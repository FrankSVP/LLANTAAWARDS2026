<?php

namespace App\Actions;

use App\Models\Ballot;
use App\Models\Category;
use App\Models\Nomination;
use App\Support\VotingWindow;
use Illuminate\Database\QueryException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SubmitBallot
{
    public function __construct(private VotingWindow $votingWindow) {}

    /**
     * Store a ballot after validating business rules.
     *
     * @param  array<int|string, mixed>  $votes  Map of category_id => nomination_id
     */
    public function handle(array $votes, string $voterToken, string $ipHash, ?string $userAgent): Ballot
    {
        if (! $this->votingWindow->isOpen()) {
            throw ValidationException::withMessages([
                'votes' => 'La votación ya está cerrada.',
            ]);
        }

        if ($votes === []) {
            throw ValidationException::withMessages([
                'votes' => 'Selecciona al menos una nominación antes de enviar tu voto.',
            ]);
        }

        try {
            return $this->createBallot($votes, $voterToken, $ipHash, $userAgent);
        } catch (QueryException $exception) {
            if ($this->isUniqueConstraintViolation($exception)) {
                throw ValidationException::withMessages([
                    'votes' => 'Ya registramos un voto desde este dispositivo.',
                ]);
            }

            throw $exception;
        }
    }

    /**
     * @param  array<int|string, mixed>  $votes
     */
    private function createBallot(array $votes, string $voterToken, string $ipHash, ?string $userAgent): Ballot
    {
        return DB::transaction(function () use ($votes, $voterToken, $ipHash, $userAgent): Ballot {
            if ($this->hasAlreadyVoted($voterToken, $ipHash)) {
                throw ValidationException::withMessages([
                    'votes' => 'Ya registramos un voto desde este dispositivo.',
                ]);
            }

            $categories = $this->completeCategories();
            $rows = [];

            foreach ($votes as $categoryId => $nominationId) {
                $category = $categories->get((int) $categoryId);

                if ($category === null) {
                    throw ValidationException::withMessages([
                        'votes' => 'La categoría seleccionada no está disponible para votar.',
                    ]);
                }

                $nomination = $this->resolveNomination($category, $nominationId);

                if ($nomination === null) {
                    throw ValidationException::withMessages([
                        'votes' => 'La nominación seleccionada no pertenece a la categoría indicada.',
                    ]);
                }

                $rows[] = [
                    'category_id' => $category->id,
                    'nomination_id' => $nomination->id,
                ];
            }

            $ballot = Ballot::create([
                'voter_token' => $voterToken,
                'ip_hash' => $ipHash,
                'user_agent' => $userAgent,
            ]);

            $ballot->votes()->createMany($rows);

            return $ballot->load('votes');
        });
    }

    private function hasAlreadyVoted(string $voterToken, string $ipHash): bool
    {
        if (Ballot::where('voter_token', $voterToken)->exists()) {
            return true;
        }

        return (bool) config('awards.strict_ip') && Ballot::where('ip_hash', $ipHash)->exists();
    }

    /**
     * @return Collection<int, Category>
     */
    private function completeCategories(): Collection
    {
        return Category::withCompleteNominations()
            ->with([
                'nominations' => fn ($query) => $query
                    ->where('is_active', true)
                    ->orderBy('position')
                    ->orderBy('id'),
            ])
            ->get()
            ->keyBy('id');
    }

    private function resolveNomination(Category $category, mixed $nominationId): ?Nomination
    {
        $nominationId = filter_var($nominationId, FILTER_VALIDATE_INT);

        if ($nominationId === false) {
            return null;
        }

        return $category->nominations->firstWhere('id', $nominationId);
    }

    private function isUniqueConstraintViolation(QueryException $exception): bool
    {
        $message = mb_strtolower($exception->getMessage());

        return str_contains($message, 'unique')
            || str_contains($message, 'constraint failed');
    }
}
