<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles): mixed
    {
        $user = $request->user();
        if (! $user instanceof User || ! array_intersect($roles, $user->roles ?? [])) {
            throw new HttpException(403, 'No tienes permiso para realizar esta acción.');
        }

        return $next($request);
    }
}
