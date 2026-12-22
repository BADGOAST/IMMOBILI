<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

// Utilisation : ->middleware(AllowRoles::class.':admin,atelier')
class AllowRoles
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        $user = $request->user();
        if (! $user || ! $user->is_active || ! in_array($user->role, $roles, true)) {
            return response()->json(['success' => false, 'error' => [
                'code' => 'FORBIDDEN', 'message' => 'Action non autorisée pour votre rôle.', 'fields' => null,
            ]], 403);
        }
        return $next($request);
    }
}
