<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class EnsureVoterToken
{
    public const COOKIE_NAME = 'llanta_voter_token';

    /**
     * Ensure the request has a stable anonymous voter token cookie.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $request->cookie(self::COOKIE_NAME);

        if (! is_string($token) || ! Str::isUuid($token)) {
            $token = (string) Str::uuid();
        }

        $request->attributes->set('voter_token', $token);

        $response = $next($request);

        if ($request->cookie(self::COOKIE_NAME) !== $token) {
            $response->headers->setCookie(
                Cookie::make(
                    name: self::COOKIE_NAME,
                    value: $token,
                    minutes: 60 * 24 * 365,
                    path: '/',
                    secure: $request->isSecure(),
                    httpOnly: true,
                    sameSite: 'lax',
                ),
            );
        }

        return $response;
    }
}
