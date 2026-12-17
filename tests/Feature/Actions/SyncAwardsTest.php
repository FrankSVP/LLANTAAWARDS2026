<?php

namespace Tests\Feature\Actions;

use App\Models\Category;
use App\Models\Nomination;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

class SyncAwardsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_syncs_categories_and_nominations_from_config(): void
    {
        config([
            'awards.categories' => [
                [
                    'slug' => 'categoria-a',
                    'name' => 'Categoría A',
                    'nominations' => ['Nominado Uno', 'Nominado Dos', '   '],
                ],
                [
                    'slug' => 'categoria-b',
                    'name' => 'Categoría B',
                    'nominations' => [],
                ],
            ],
        ]);

        $this->artisan('awards:sync')
            ->expectsOutput('Sincronizadas 2 categorías y 2 nominaciones.')
            ->assertSuccessful();

        $this->assertDatabaseHas('categories', [
            'slug' => 'categoria-a',
            'name' => 'Categoría A',
            'position' => 1,
            'is_active' => true,
        ]);
        $this->assertDatabaseHas('categories', [
            'slug' => 'categoria-b',
            'name' => 'Categoría B',
            'position' => 2,
            'is_active' => true,
        ]);
        $this->assertDatabaseCount('nominations', 2);

        $categoryA = Category::where('slug', 'categoria-a')->firstOrFail();
        $this->assertDatabaseHas('nominations', [
            'category_id' => $categoryA->id,
            'name' => 'Nominado Uno',
            'slug' => 'nominado-uno',
            'image' => null,
            'position' => 1,
            'is_active' => true,
        ]);
        $this->assertDatabaseHas('nominations', [
            'category_id' => $categoryA->id,
            'name' => 'Nominado Dos',
            'slug' => 'nominado-dos',
            'position' => 2,
            'is_active' => true,
        ]);

        $this->artisan('awards:sync')->assertSuccessful();

        $this->assertDatabaseCount('categories', 2);
        $this->assertDatabaseCount('nominations', 2);
    }

    public function test_updates_categories_and_deactivates_removed_entries(): void
    {
        config([
            'awards.categories' => [
                [
                    'slug' => 'categoria-a',
                    'name' => 'Categoría A',
                    'nominations' => ['Nominado Uno', 'Nominado Dos'],
                ],
                [
                    'slug' => 'categoria-b',
                    'name' => 'Categoría B',
                    'nominations' => ['Otro Nominado'],
                ],
            ],
        ]);

        $this->artisan('awards:sync')->assertSuccessful();

        config([
            'awards.categories' => [
                [
                    'slug' => 'categoria-a',
                    'name' => 'Categoría A Renombrada',
                    'nominations' => ['Nominado Uno'],
                ],
            ],
        ]);

        $this->artisan('awards:sync')
            ->expectsOutput('Sincronizadas 1 categorías y 1 nominaciones.')
            ->assertSuccessful();

        $this->assertDatabaseHas('categories', [
            'slug' => 'categoria-a',
            'name' => 'Categoría A Renombrada',
            'is_active' => true,
        ]);
        $this->assertDatabaseHas('categories', [
            'slug' => 'categoria-b',
            'is_active' => false,
        ]);
        $this->assertDatabaseHas('nominations', [
            'slug' => 'nominado-uno',
            'name' => 'Nominado Uno',
            'is_active' => true,
        ]);
        $this->assertDatabaseHas('nominations', [
            'slug' => 'nominado-dos',
            'is_active' => false,
        ]);
        $this->assertDatabaseHas('nominations', [
            'slug' => 'otro-nominado',
            'is_active' => false,
        ]);
        $this->assertSame(3, Nomination::count());
    }

    public function test_syncs_the_real_awards_configuration(): void
    {
        $this->artisan('awards:sync')->assertSuccessful();

        $this->assertSame(30, Category::count());
        $this->assertSame(36, Nomination::where('is_active', true)->count());
        $this->assertSame(10, Category::withCompleteNominations()->count());
        $this->assertDatabaseHas('nominations', [
            'slug' => 'midudev',
            'image' => '/images/nominations/midudev.webp',
        ]);
    }
}
