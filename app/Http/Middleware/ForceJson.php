<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

// Toutes les réponses de /api/v1 sont en JSON, même si le client n'envoie pas Accept.
class ForceJson
{
    public function handle(Request $request, Closure $next)
    {
        $request->headers->set('Accept', 'application/json');
        return $next($request);
    }
}
