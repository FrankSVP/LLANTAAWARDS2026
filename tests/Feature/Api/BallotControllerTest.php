<?php

namespace Tests\Feature\Api;

use App\Http\Middleware\EnsureVoterToken;
use App\Models\Category;
use App\Models\Nomination;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class BallotControllerTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_valid_ballot_creates_ballot_and_votes_and_returns_201(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category, $nominations] = $this->completeCategory();
        $voterToken = (string) Str::uuid();

        $response = $this->submitBallot($voterToken, [
            $category->id => $nominations[0]->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('message', '¡Voto registrado! Gracias por participar en los LLANTA AWARDS.')
            ->assertJsonPath('ballot.votes_count', 1);

        $this->assertDatabaseHas('ballots', [
            'voter_token' => $voterToken,
        ]);
        $this->assertDatabaseHas('votes', [
            'category_id' => $category->id,
            'nomination_id' => $nominations[0]->id,
        ]);
        $this->assertDatabaseCount('ballots', 1);
        $this->assertDatabaseCount('votes', 1);
    }

    public function test_ballot_allows_abstaining_in_some_categories(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$firstCategory, $firstNominations] = $this->completeCategory('Categoría Uno', 1);
        [$secondCategory] = $this->completeCategory('Categoría Dos', 2);
        $voterToken = (string) Str::uuid();

        $response = $this->submitBallot($voterToken, [
            $firstCategory->id => $firstNominations[1]->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('ballot.votes_count', 1);

        $this->assertDatabaseCount('ballots', 1);
        $this->assertDatabaseHas('votes', [
            'category_id' => $firstCategory->id,
            'nomination_id' => $firstNominations[1]->id,
        ]);
        $this->assertDatabaseMissing('votes', [
            'category_id' => $secondCategory->id,
        ]);
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    #[DataProvider('emptyBallotProvider')]
    public function test_rejects_empty_ballot_with_422(array $payload): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        $this->completeCategory();

        $response = $this->withCredentials()
            ->withCookie(EnsureVoterToken::COOKIE_NAME, (string) Str::uuid())
            ->postJson('/api/ballots', $payload);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath(
                'errors.votes.0',
                'Selecciona al menos una nominación antes de enviar tu voto.',
            );

        $this->assertDatabaseCount('ballots', 0);
        $this->assertDatabaseCount('votes', 0);
    }

    /**
     * @return array<string, array{0: array<string, mixed>}>
     */
    public static function emptyBallotProvider(): array
    {
        return [
            'missing votes field' => [[]],
            'empty votes map' => [['votes' => []]],
        ];
    }

    public function test_duplicate_vote_from_same_device_returns_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category, $nominations] = $this->completeCategory();
        $voterToken = (string) Str::uuid();

        $this->submitBallot($voterToken, [$category->id => $nominations[0]->id])
            ->assertCreated();

        $response = $this->submitBallot($voterToken, [$category->id => $nominations[1]->id]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath('errors.votes.0', 'Ya registramos un voto desde este dispositivo.');

        $this->assertDatabaseCount('ballots', 1);
        $this->assertDatabaseCount('votes', 1);
        $this->assertDatabaseHas('votes', [
            'category_id' => $category->id,
            'nomination_id' => $nominations[0]->id,
        ]);
        $this->assertDatabaseMissing('votes', [
            'category_id' => $category->id,
            'nomination_id' => $nominations[1]->id,
        ]);
    }

    public function test_vote_is_rejected_after_closing_time_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2027-01-01 05:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);
        [$category, $nominations] = $this->completeCategory();

        $response = $this->submitBallot((string) Str::uuid(), [
            $category->id => $nominations[0]->id,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath('errors.votes.0', 'La votación ya está cerrada.');

        $this->assertDatabaseCount('ballots', 0);
        $this->assertDatabaseCount('votes', 0);
    }

    public function test_rejects_category_with_fewer_than_two_active_nominations_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category, $nominations] = $this->completeCategory();

        $nominations[1]->update(['is_active' => false]);

        $response = $this->submitBallot((string) Str::uuid(), [
            $category->id => $nominations[0]->id,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath(
                'errors.votes.0',
                'La categoría seleccionada no está disponible para votar.',
            );

        $this->assertDatabaseCount('ballots', 0);
    }

    public function test_rejects_inactive_category_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category, $nominations] = $this->completeCategory();
        $category->update(['is_active' => false]);

        $response = $this->submitBallot((string) Str::uuid(), [
            $category->id => $nominations[0]->id,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath(
                'errors.votes.0',
                'La categoría seleccionada no está disponible para votar.',
            );

        $this->assertDatabaseCount('ballots', 0);
    }

    public function test_rejects_nomination_that_does_not_belong_to_category_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$firstCategory] = $this->completeCategory('Categoría Uno', 1);
        [, $secondNominations] = $this->completeCategory('Categoría Dos', 2);

        $response = $this->submitBallot((string) Str::uuid(), [
            $firstCategory->id => $secondNominations[0]->id,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath(
                'errors.votes.0',
                'La nominación seleccionada no pertenece a la categoría indicada.',
            );

        $this->assertDatabaseCount('ballots', 0);
    }

    public function test_rejects_inactive_nomination_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category, $nominations] = $this->completeCategory('Categoría Uno', 1, [
            'Nominado A',
            'Nominado B',
            'Nominado C',
        ]);

        $nominations[2]->update(['is_active' => false]);

        $response = $this->submitBallot((string) Str::uuid(), [
            $category->id => $nominations[2]->id,
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath(
                'errors.votes.0',
                'La nominación seleccionada no pertenece a la categoría indicada.',
            );

        $this->assertDatabaseCount('ballots', 0);
    }

    public function test_rejects_non_integer_nomination_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category] = $this->completeCategory();

        $response = $this->submitBallot((string) Str::uuid(), [
            $category->id => 'no-es-un-numero',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(["votes.{$category->id}"]);

        $this->assertDatabaseCount('ballots', 0);
    }

    public function test_votes_across_multiple_categories_are_stored(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$firstCategory, $firstNominations] = $this->completeCategory('Categoría Uno', 1);
        [$secondCategory, $secondNominations] = $this->completeCategory('Categoría Dos', 2);

        $response = $this->submitBallot((string) Str::uuid(), [
            $firstCategory->id => $firstNominations[0]->id,
            $secondCategory->id => $secondNominations[1]->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('ballot.votes_count', 2);

        $this->assertDatabaseCount('ballots', 1);
        $this->assertDatabaseCount('votes', 2);
    }

    public function test_strict_ip_mode_blocks_second_ballot_from_same_ip_with_422(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        config(['awards.strict_ip' => true]);
        [$category, $nominations] = $this->completeCategory();

        $this->submitBallot((string) Str::uuid(), [$category->id => $nominations[0]->id])
            ->assertCreated();

        $response = $this->submitBallot((string) Str::uuid(), [$category->id => $nominations[1]->id]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['votes'])
            ->assertJsonPath('errors.votes.0', 'Ya registramos un voto desde este dispositivo.');

        $this->assertDatabaseCount('ballots', 1);
    }

    public function test_two_devices_on_same_ip_can_vote_when_strict_ip_is_disabled(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        config(['awards.strict_ip' => false]);
        [$category, $nominations] = $this->completeCategory();

        $this->submitBallot((string) Str::uuid(), [$category->id => $nominations[0]->id])
            ->assertCreated();

        $this->submitBallot((string) Str::uuid(), [$category->id => $nominations[0]->id])
            ->assertCreated();

        $this->assertDatabaseCount('ballots', 2);
        $this->assertDatabaseCount('votes', 2);
    }

    public function test_rate_limits_ballot_submissions_per_ip(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        [$category, $nominations] = $this->completeCategory();

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->submitBallot((string) Str::uuid(), [
                $category->id => $nominations[0]->id,
            ])->assertCreated();
        }

        $this->submitBallot((string) Str::uuid(), [
            $category->id => $nominations[0]->id,
        ])->assertTooManyRequests();

        $this->assertDatabaseCount('ballots', 5);
    }

    /**
     * @param  list<string>  $nominationNames
     * @return array{0: Category, 1: Collection<int, Nomination>}
     */
    private function completeCategory(
        string $name = 'Mejor Categoría',
        int $position = 1,
        array $nominationNames = ['Nominado A', 'Nominado B'],
    ): array {
        $category = Category::factory()->create([
            'name' => $name,
            'slug' => Str::slug($name).'-'.$position,
            'position' => $position,
        ]);

        $nominations = collect($nominationNames)
            ->map(fn (string $nominationName, int $index): Nomination => Nomination::factory()
                ->for($category)
                ->create([
                    'name' => $nominationName,
                    'slug' => Str::slug($nominationName).'-'.($index + 1),
                    'position' => $index + 1,
                ]));

        return [$category, $nominations];
    }

    /**
     * @param  array<int|string, mixed>  $votes
     */
    private function submitBallot(string $voterToken, array $votes): TestResponse
    {
        return $this->withCredentials()
            ->withCookie(EnsureVoterToken::COOKIE_NAME, $voterToken)
            ->postJson('/api/ballots', ['votes' => $votes]);
    }
}
