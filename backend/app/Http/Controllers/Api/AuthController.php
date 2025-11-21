<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
	public function login(Request $request)
	{
		$credentials = $request->validate([
			'email' => 'required|email',
			'password' => 'required|string',
		]);

		if (!Auth::attempt($credentials)) {
			return response()->json(['message' => 'Invalid credentials'], 401);
		}

		/** @var User $user */
		$user = Auth::user();
		$plain = bin2hex(random_bytes(32));
		$token = ApiToken::create([
			'user_id' => $user->id,
			'token_hash' => hash('sha256', $plain),
			'abilities' => 'admin',
			'expires_at' => now()->addDays(7),
		]);

		return response()->json([
			'token' => $plain,
			'user' => [
				'id' => $user->id,
				'name' => $user->name,
				'email' => $user->email,
			],
		]);
	}

	public function logout(Request $request)
	{
		$authHeader = $request->header('Authorization');
		if ($authHeader && str_starts_with($authHeader, 'Bearer ')) {
			$token = substr($authHeader, 7);
			ApiToken::query()->where('token_hash', hash('sha256', $token))->delete();
		}
		return response()->json(['ok' => true]);
	}

	public function me(Request $request)
	{
		$userId = $request->attributes->get('auth_user_id');
		$user = User::find($userId);
		return response()->json($user);
	}
}






