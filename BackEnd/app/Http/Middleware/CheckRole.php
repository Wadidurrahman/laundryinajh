<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class CheckRole
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        $user = Auth::guard('api')->user();

        // Jika tidak ada user ATAU role user tidak ada dalam daftar role yang diizinkan
        if (! $user || ! in_array($user->role, $roles)) {
            // Tolak akses dengan respons JSON
            return response()->json(['error' => 'Unauthorized Access.'], 403);
        }

        // Jika role cocok, lanjutkan permintaan ke controller
        return $next($request);
    }
}

