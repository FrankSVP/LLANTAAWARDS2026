<?php

namespace Database\Factories;

use App\Models\Ballot;
use App\Models\Category;
use App\Models\Nomination;
use App\Models\Vote;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Vote>
 */
class VoteFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ballot_id' => Ballot::factory(),
            'category_id' => Category::factory(),
            'nomination_id' => Nomination::factory(),
        ];
    }
}
