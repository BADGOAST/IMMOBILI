<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

// Vérifie le jeton d'accès (Bearer). Un jeton de rafraîchissement n'est pas accepté ici.
// Répond 401 au format {success:false, error} : apiClient.js tente alors /auth/refresh.
class ApiAuth
{
    public function handle(Request $request, Closure $next)
    {
        $user = Auth::guard('sanctum')->user();
        if (! $user || ! $user->tokenCan('api') || ! $user->is_active) {
            return response()->json(['success' => false, 'error' => [
                'code' => 'UNAUTHENTICATED', 'message' => 'Session absente ou expirée.', 'fields' => null,
            ]], 401);
        }
        Auth::setUser($user);
        $request->setUserResolver(fn () => $user);
        return $next($request);
    }
}
