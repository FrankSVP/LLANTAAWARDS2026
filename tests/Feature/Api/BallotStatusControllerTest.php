<?php

namespace Tests\Feature\Api;

use App\Http\Middleware\EnsureVoterToken;
use App\Models\Ballot;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class BallotStatusControllerTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_reports_not_voted_and_open_before_deadline(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);

        $this->withCredentials()->withCookie(EnsureVoterToken::COOKIE_NAME, (string) Str::uuid())
            ->getJson('/api/ballots/status')
            ->assertOk()
            ->assertJsonPath('has_voted', false)
            ->assertJsonPath('is_open', true)
            ->assertJsonPath('closes_at', '2027-01-01T04:59:00+00:00');
    }

    public function test_reports_voted_when_ballot_exists_for_device(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        $voterToken = (string) Str::uuid();
        Ballot::factory()->create(['voter_token' => $voterToken]);

        $this->withCredentials()->withCookie(EnsureVoterToken::COOKIE_NAME, $voterToken)
            ->getJson('/api/ballots/status')
            ->assertOk()
            ->assertJsonPath('has_voted', true)
            ->assertJsonPath('is_open', true);
    }

    public function test_reports_closed_after_deadline(): void
    {
        $this->travelTo(CarbonImmutable::parse('2027-01-01 05:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);

        $this->withCredentials()->withCookie(EnsureVoterToken::COOKIE_NAME, (string) Str::uuid())
            ->getJson('/api/ballots/status')
            ->assertOk()
            ->assertJsonPath('has_voted', false)
            ->assertJsonPath('is_open', false);
    }

    public function test_reports_voted_and_closed_when_ballot_exists_after_deadline(): void
    {
        $this->travelTo(CarbonImmutable::parse('2027-01-01 05:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);
        $voterToken = (string) Str::uuid();
        Ballot::factory()->create(['voter_token' => $voterToken]);

        $this->withCredentials()->withCookie(EnsureVoterToken::COOKIE_NAME, $voterToken)
            ->getJson('/api/ballots/status')
            ->assertOk()
            ->assertJsonPath('has_voted', true)
            ->assertJsonPath('is_open', false);
    }
}
