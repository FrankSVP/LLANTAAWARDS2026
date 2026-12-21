<?php

namespace App\Actions;

use App\Models\Category;
use App\Models\Nomination;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SyncAwards
{
    /**
     * Sync categories and nominations from config/awards.php into the database.
     *
     * @return array{categories: int, nominations: int}
     */
    public function handle(): array
    {
        $categories = config('awards.categories', []);

        return DB::transaction(function () use ($categories): array {
            $activeCategorySlugs = [];
            $nominationCount = 0;

            foreach (array_values($categories) as $categoryIndex => $categoryData) {
                $categoryName = trim((string) ($categoryData['name'] ?? ''));
                $categorySlug = (string) ($categoryData['slug'] ?? Str::slug($categoryName));

                if ($categoryName === '' || $categorySlug === '') {
                    continue;
                }

                $category = Category::updateOrCreate(
                    ['slug' => $categorySlug],
                    [
                        'name' => $categoryName,
                        'position' => $categoryIndex + 1,
                        'is_active' => true,
                    ],
                );

                $activeCategorySlugs[] = $categorySlug;
                $activeNominationSlugs = [];

                foreach (array_values($categoryData['nominations'] ?? []) as $nominationIndex => $nominationName) {
                    $nominationName = trim((string) $nominationName);

                    if ($nominationName === '') {
                        continue;
                    }

                    $baseSlug = Str::slug($nominationName) ?: 'nominado-'.($nominationIndex + 1);
                    $nominationSlug = $this->uniqueNominationSlug($baseSlug, $activeNominationSlugs);
                    $activeNominationSlugs[] = $nominationSlug;

                    Nomination::updateOrCreate(
                        [
                            'category_id' => $category->id,
                            'slug' => $nominationSlug,
                        ],
                        [
                            'name' => $nominationName,
                            'image' => $this->resolveImagePath($nominationSlug),
                            'position' => $nominationIndex + 1,
                            'is_active' => true,
                        ],
                    );

                    $nominationCount++;
                }

                $category->nominations()
                    ->when(
                        $activeNominationSlugs === [],
                        fn ($query) => $query,
                        fn ($query) => $query->whereNotIn('slug', $activeNominationSlugs),
                    )
                    ->update(['is_active' => false]);
            }

            Category::query()
                ->whereNotIn('slug', $activeCategorySlugs)
                ->update(['is_active' => false]);

            Nomination::query()
                ->whereIn('category_id', Category::query()->where('is_active', false)->select('id'))
                ->update(['is_active' => false]);

            return [
                'categories' => count($activeCategorySlugs),
                'nominations' => $nominationCount,
            ];
        });
    }

    /**
     * Look up a representative image named after the nomination slug.
     */
    private function resolveImagePath(string $nominationSlug): ?string
    {
        foreach (['webp', 'png', 'jpg', 'jpeg', 'svg'] as $extension) {
            $relativePath = "images/nominations/{$nominationSlug}.{$extension}";

            if (is_file(public_path($relativePath))) {
                return '/'.$relativePath;
            }
        }

        return null;
    }

    /**
     * @param  list<string>  $usedSlugs
     */
    private function uniqueNominationSlug(string $baseSlug, array $usedSlugs): string
    {
        $slug = $baseSlug;
        $suffix = 2;

        while (in_array($slug, $usedSlugs, true)) {
            $slug = $baseSlug.'-'.$suffix;
            $suffix++;
        }

        return $slug;
    }
}
