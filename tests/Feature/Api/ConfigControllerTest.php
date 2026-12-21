<?php

namespace Tests\Feature\Api;

use App\Http\Middleware\EnsureVoterToken;
use App\Models\Category;
use App\Models\Nomination;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class ConfigControllerTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_returns_active_complete_categories_and_voting_window(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-12-17 12:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);

        $firstCategory = Category::factory()->create([
            'name' => 'Primera Categoría',
            'slug' => 'primera-categoria',
            'position' => 1,
        ]);
        Nomination::factory()->for($firstCategory)->create([
            'name' => 'Primer Nominado',
            'slug' => 'primer-nominado',
            'image' => '/images/nominations/midudev.webp',
            'position' => 1,
        ]);
        Nomination::factory()->for($firstCategory)->create([
            'name' => 'Segundo Nominado',
            'slug' => 'segundo-nominado',
            'position' => 2,
        ]);

        $secondCategory = Category::factory()->create([
            'name' => 'Segunda Categoría',
            'slug' => 'segunda-categoria',
            'position' => 2,
        ]);
        Nomination::factory()->for($secondCategory)->create([
            'name' => 'Tercer Nominado',
            'slug' => 'tercer-nominado',
            'position' => 1,
        ]);
        Nomination::factory()->for($secondCategory)->create([
            'name' => 'Cuarto Nominado',
            'slug' => 'cuarto-nominado',
            'position' => 2,
        ]);

        $incompleteCategory = Category::factory()->create([
            'name' => 'Categoría Incompleta',
            'slug' => 'categoria-incompleta',
            'position' => 3,
        ]);
        Nomination::factory()->for($incompleteCategory)->create([
            'name' => 'Único Nominado',
            'slug' => 'unico-nominado',
            'position' => 1,
        ]);

        $inactiveCategory = Category::factory()->inactive()->create([
            'name' => 'Categoría Inactiva',
            'slug' => 'categoria-inactiva',
            'position' => 4,
        ]);
        Nomination::factory()->for($inactiveCategory)->create([
            'name' => 'Inactivo Uno',
            'slug' => 'inactivo-uno',
            'position' => 1,
        ]);
        Nomination::factory()->for($inactiveCategory)->create([
            'name' => 'Inactivo Dos',
            'slug' => 'inactivo-dos',
            'position' => 2,
        ]);

        $response = $this->getJson('/api/config');

        $response->assertOk()
            ->assertJsonPath('voting.is_open', true)
            ->assertJsonPath('voting.closes_at', '2027-01-01T04:59:00+00:00')
            ->assertJsonPath('voting.timezone', 'America/Lima')
            ->assertJsonCount(2, 'categories')
            ->assertJsonPath('categories.0.id', $firstCategory->id)
            ->assertJsonPath('categories.0.nominations.0.name', 'Primer Nominado')
            ->assertJsonPath('categories.0.nominations.0.image', '/images/nominations/midudev.webp')
            ->assertJsonPath('categories.0.nominations.1.name', 'Segundo Nominado')
            ->assertJsonPath('categories.1.id', $secondCategory->id);

        $cookie = $response->getCookie(EnsureVoterToken::COOKIE_NAME);

        $this->assertNotNull($cookie);
        $this->assertTrue(Str::isUuid($cookie->getValue()));
        $this->assertTrue($cookie->isHttpOnly());
    }

    public function test_keeps_existing_voter_cookie_without_rotating_it(): void
    {
        $voterToken = (string) Str::uuid();

        $this->withCredentials()
            ->withCookie(EnsureVoterToken::COOKIE_NAME, $voterToken)
            ->getJson('/api/config')
            ->assertOk()
            ->assertCookieMissing(EnsureVoterToken::COOKIE_NAME);
    }

    public function test_reports_closed_voting_after_deadline(): void
    {
        $this->travelTo(CarbonImmutable::parse('2027-01-01 05:00:00', 'UTC'));
        config([
            'awards.voting_closes_at' => '2026-12-31 23:59',
            'awards.timezone' => 'America/Lima',
        ]);

        $this->getJson('/api/config')
            ->assertOk()
            ->assertJsonPath('voting.is_open', false);
    }
}
