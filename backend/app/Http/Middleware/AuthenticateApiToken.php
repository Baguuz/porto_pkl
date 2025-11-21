<?php

namespace App\Http\Middleware;

use App\Models\ApiToken;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthenticateApiToken
{
	public function handle(Request $request, Closure $next): Response
	{
		$authHeader = $request->header('Authorization');
		if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
			return response()->json(['message' => 'Unauthorized'], 401);
		}
		$token = substr($authHeader, 7);
		$hash = hash('sha256', $token);
		$record = ApiToken::query()
			->where('token_hash', $hash)
			->where(function ($q) {
				$q->whereNull('expires_at')->orWhere('expires_at', '>', now());
			})
			->first();
		if (!$record) {
			return response()->json(['message' => 'Unauthorized'], 401);
		}
		// Optionally you can set authenticated user id in request
		$request->attributes->set('auth_user_id', $record->user_id);
		return $next($request);
	}
}






