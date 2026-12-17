<?php

use App\Http\Controllers\Api\BallotController;
use App\Http\Controllers\Api\BallotStatusController;
use App\Http\Controllers\Api\ConfigController;
use App\Http\Controllers\Api\ResultController;
use App\Http\Controllers\PageController;
use App\Http\Middleware\EnsureVoterToken;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'index'])->name('home');
Route::get('/resultados', [PageController::class, 'results'])->name('results');

Route::middleware(EnsureVoterToken::class)
    ->prefix('api')
    ->group(function (): void {
        Route::get('/config', ConfigController::class)->name('api.config');
        Route::get('/ballots/status', BallotStatusController::class)->name('api.ballots.status');
        Route::post('/ballots', [BallotController::class, 'store'])
            ->middleware('throttle:ballots')
            ->name('api.ballots.store');
        Route::get('/results', ResultController::class)->name('api.results');
    });
