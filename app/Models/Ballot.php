<?php

namespace App\Models;

use Database\Factories\BallotFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['voter_token', 'ip_hash', 'user_agent'])]
#[Hidden(['ip_hash', 'user_agent'])]
class Ballot extends Model
{
    /** @use HasFactory<BallotFactory> */
    use HasFactory;

    /**
     * @return HasMany<Vote, $this>
     */
    public function votes(): HasMany
    {
        return $this->hasMany(Vote::class);
    }
}
