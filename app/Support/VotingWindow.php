<?php

namespace App\Support;

use Carbon\CarbonImmutable;

class VotingWindow
{
    public function closesAt(): CarbonImmutable
    {
        return CarbonImmutable::parse(
            (string) config('awards.voting_closes_at'),
            $this->timezone(),
        )->utc();
    }

    public function isOpen(): bool
    {
        return now()->lt($this->closesAt());
    }

    public function timezone(): string
    {
        return (string) config('awards.timezone', 'America/Lima');
    }
}
