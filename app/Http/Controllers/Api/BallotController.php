<?php

namespace App\Http\Controllers\Api;

use App\Actions\SubmitBallot;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreBallotRequest;
use Illuminate\Http\JsonResponse;

class BallotController extends Controller
{
    public function store(StoreBallotRequest $request, SubmitBallot $submitBallot): JsonResponse
    {
        $voterToken = (string) $request->attributes->get('voter_token');
        $ipHash = hash_hmac('sha256', (string) $request->ip(), (string) config('app.key'));

        $ballot = $submitBallot->handle(
            $request->ballotVotes(),
            $voterToken,
            $ipHash,
            $request->userAgent(),
        );

        return response()->json([
            'message' => '¡Voto registrado! Gracias por participar en los LLANTA AWARDS.',
            'ballot' => [
                'id' => $ballot->id,
                'votes_count' => $ballot->votes->count(),
            ],
        ], 201);
    }
}
