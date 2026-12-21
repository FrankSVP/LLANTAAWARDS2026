<?php

namespace Tests\Feature\Api;

use App\Models\Ballot;
use App\Models\Category;
use App\Models\Nomination;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;
use Tests\TestCase;

class ResultControllerTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_returns_counts_percentages_winners_and_shared_ties(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);

        [$firstCategory, $firstNominations] = $this->categoryWithNominations(
            'Mejor Framework',
            'mejor-framework',
            1,
            ['Laravel', 'Rust'],
        );
        [$secondCategory, $secondNominations] = $this->categoryWithNominations(
            'Mejor Lenguaje',
            'mejor-lenguaje',
            2,
            ['PHP', 'Python'],
        );
        [$incompleteCategory, $incompleteNominations] = $this->categoryWithNominations(
            'Categoría Incompleta',
            'categoria-incompleta',
            3,
            ['Solo Uno'],
        );
        $inactiveCategory = Category::factory()->inactive()->create([
            'name' => 'Categoría Inactiva',
            'slug' => 'categoria-inactiva',
            'position' => 4,
        ]);
        Collection::times(2)->each(fn (int $index) => Nomination::factory()->for($inactiveCategory)->create([
            'name' => 'Inactivo '.$index,
            'slug' => 'inactivo-'.$index,
            'position' => $index,
        ]));

        $firstBallot = Ballot::factory()->create();
        $this->castVote($firstBallot, $firstCategory, $firstNominations[0]);
        $this->castVote($firstBallot, $secondCategory, $secondNominations[0]);
        $this->castVote($firstBallot, $incompleteCategory, $incompleteNominations[0]);

        $secondBallot = Ballot::factory()->create();
        $this->castVote($secondBallot, $firstCategory, $firstNominations[0]);
        $this->castVote($secondBallot, $secondCategory, $secondNominations[1]);

        $thirdBallot = Ballot::factory()->create();
        $this->castVote($thirdBallot, $firstCategory, $firstNominations[1]);

        $response = $this->getJson('/api/results');

        $response->assertOk()
            ->assertJsonPath('meta.is_open', true)
            ->assertJsonPath('meta.closes_at', '2027-01-01T04:59:00+00:00')
            ->assertJsonPath('meta.timezone', 'America/Lima')
            ->assertJsonPath('meta.total_ballots', 3)
            ->assertJsonCount(2, 'categories')
            ->assertJsonPath('categories.0.id', $firstCategory->id)
            ->assertJsonPath('categories.0.total_votes', 3)
            ->assertJsonPath('categories.0.winners', [$firstNominations[0]->id])
            ->assertJsonPath('categories.0.nominations.0.name', 'Laravel')
            ->assertJsonPath('categories.0.nominations.0.votes', 2)
            ->assertJsonPath('categories.0.nominations.1.name', 'Rust')
            ->assertJsonPath('categories.0.nominations.1.votes', 1)
            ->assertJsonPath('categories.1.id', $secondCategory->id)
            ->assertJsonPath('categories.1.total_votes', 2)
            ->assertJsonPath('categories.1.winners', [$secondNominations[0]->id, $secondNominations[1]->id]);

        $this->assertSame(66.7, (float) $response->json('categories.0.nominations.0.percentage'));
        $this->assertSame(33.3, (float) $response->json('categories.0.nominations.1.percentage'));
        $this->assertSame(50.0, (float) $response->json('categories.1.nominations.0.percentage'));
        $this->assertSame(50.0, (float) $response->json('categories.1.nominations.1.percentage'));
    }

    public function test_category_without_votes_has_empty_winners_and_zero_percentages(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        $this->categoryWithNominations('Categoría Vacía', 'categoria-vacia', 1, ['Uno', 'Dos']);

        $response = $this->getJson('/api/results');

        $response->assertOk()
            ->assertJsonPath('meta.total_ballots', 0)
            ->assertJsonPath('categories.0.total_votes', 0)
            ->assertJsonPath('categories.0.winners', [])
            ->assertJsonPath('categories.0.nominations.0.votes', 0)
            ->assertJsonPath('categories.0.nominations.1.votes', 0);

        $this->assertSame(0.0, (float) $response->json('categories.0.nominations.0.percentage'));
        $this->assertSame(0.0, (float) $response->json('categories.0.nominations.1.percentage'));
    }

    public function test_reports_closed_after_deadline(): void
    {
        $this->travelTo(CarbonImmutable::parse('2027-01-01 05:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);
        $this->categoryWithNominations('Categoría', 'categoria', 1, ['Uno', 'Dos']);

        $this->getJson('/api/results')
            ->assertOk()
            ->assertJsonPath('meta.is_open', false);
    }

    /**
     * @param  list<string>  $nominationNames
     * @return array{0: Category, 1: Collection<int, Nomination>}
     */
    private function categoryWithNominations(
        string $categoryName,
        string $categorySlug,
        int $position,
        array $nominationNames,
    ): array {
        $category = Category::factory()->create([
            'name' => $categoryName,
            'slug' => $categorySlug,
            'position' => $position,
        ]);

        $nominations = collect($nominationNames)
            ->map(fn (string $nominationName, int $index): Nomination => Nomination::factory()
                ->for($category)
                ->create([
                    'name' => $nominationName,
                    'slug' => Str::slug($nominationName),
                    'position' => $index + 1,
                ]));

        return [$category, $nominations];
    }

    private function castVote(Ballot $ballot, Category $category, Nomination $nomination): void
    {
        $ballot->votes()->create([
            'category_id' => $category->id,
            'nomination_id' => $nomination->id,
        ]);
    }
}
