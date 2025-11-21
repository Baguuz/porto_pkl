<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Profile;
use Illuminate\Http\Request;

class ProfileController extends Controller
{
	public function show()
	{
		$profile = Profile::query()->first();
		return response()->json($profile);
	}

	public function upsert(Request $request)
	{
		$data = $request->validate([
			'name' => 'nullable|string|max:255',
			'role' => 'nullable|string|max:255',
			'bio' => 'nullable|string',
			'contact' => 'nullable|array',
		]);

		$profile = Profile::query()->first();
		if (!$profile) {
			$profile = Profile::create($data);
		} else {
			$profile->update($data);
		}
		return response()->json($profile);
	}
}





