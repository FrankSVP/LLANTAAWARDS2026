<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use App\Support\VotingWindow;
use Illuminate\Http\JsonResponse;

class ConfigController extends Controller
{
    public function __invoke(VotingWindow $votingWindow): JsonResponse
    {
        $categories = Category::withCompleteNominations()
            ->with([
                'nominations' => fn ($query) => $query
                    ->where('is_active', true)
                    ->orderBy('position')
                    ->orderBy('id'),
            ])
            ->orderBy('position')
            ->orderBy('id')
            ->get();

        return response()->json([
            'voting' => [
                'is_open' => $votingWindow->isOpen(),
                'closes_at' => $votingWindow->closesAt()->toIso8601String(),
                'timezone' => $votingWindow->timezone(),
                'server_time' => now()->toIso8601String(),
            ],
            'categories' => CategoryResource::collection($categories),
        ]);
    }
}
