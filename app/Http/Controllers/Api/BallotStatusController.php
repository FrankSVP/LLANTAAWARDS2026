<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ballot;
use App\Support\VotingWindow;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BallotStatusController extends Controller
{
    public function __invoke(Request $request, VotingWindow $votingWindow): JsonResponse
    {
        $voterToken = (string) $request->attributes->get('voter_token');

        return response()->json([
            'has_voted' => Ballot::where('voter_token', $voterToken)->exists(),
            'is_open' => $votingWindow->isOpen(),
            'closes_at' => $votingWindow->closesAt()->toIso8601String(),
        ]);
    }
}
