<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ballot;
use App\Models\Category;
use App\Support\VotingWindow;
use Illuminate\Http\JsonResponse;

class ResultController extends Controller
{
    public function __invoke(VotingWindow $votingWindow): JsonResponse
    {
        $categories = Category::withCompleteNominations()
            ->with([
                'nominations' => fn ($query) => $query
                    ->where('is_active', true)
                    ->withCount('votes')
                    ->orderBy('position')
                    ->orderBy('id'),
            ])
            ->orderBy('position')
            ->orderBy('id')
            ->get();

        $categoryResults = $categories->map(function (Category $category): array {
            $nominations = $category->nominations
                ->sortBy([
                    ['votes_count', 'desc'],
                    ['position', 'asc'],
                    ['id', 'asc'],
                ])
                ->values();

            $totalVotes = (int) $nominations->sum('votes_count');
            $highestVotes = (int) ($nominations->max('votes_count') ?? 0);
            $winnerIds = $highestVotes > 0
                ? $nominations->where('votes_count', $highestVotes)->pluck('id')->values()->all()
                : [];

            return [
                'id' => $category->id,
                'slug' => $category->slug,
                'name' => $category->name,
                'position' => $category->position,
                'total_votes' => $totalVotes,
                'winners' => $winnerIds,
                'nominations' => $nominations->map(fn ($nomination): array => [
                    'id' => $nomination->id,
                    'name' => $nomination->name,
                    'votes' => (int) $nomination->votes_count,
                    'percentage' => $totalVotes > 0
                        ? round(((int) $nomination->votes_count / $totalVotes) * 100, 1)
                        : 0.0,
                ])->all(),
            ];
        })->all();

        return response()->json([
            'meta' => [
                'is_open' => $votingWindow->isOpen(),
                'closes_at' => $votingWindow->closesAt()->toIso8601String(),
                'timezone' => $votingWindow->timezone(),
                'server_time' => now()->toIso8601String(),
                'total_ballots' => Ballot::count(),
            ],
            'categories' => $categoryResults,
        ]);
    }
}
