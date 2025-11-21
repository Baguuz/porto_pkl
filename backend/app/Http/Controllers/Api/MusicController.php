<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Music;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Schema;

class MusicController extends Controller
{
    public function index()
    {
        $q = Music::query();
        $search = request('search');
        $isPublished = request('is_published');
        
        if ($search) {
            $q->where(function ($qq) use ($search) {
                $qq->where('title', 'like', "%$search%")
                    ->orWhere('artist', 'like', "%$search%")
                    ->orWhere('description', 'like', "%$search%");
            });
        }
        
        if (!is_null($isPublished) && Schema::hasColumn('musics', 'is_published')) {
            $published = filter_var($isPublished, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
            if ($published !== null) {
                $q->where('is_published', $published);
            }
        }
        
        return response()->json($q->latest()->get());
    }

    public function show(Music $music)
    {
        return response()->json($music);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'artist' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'file_url' => 'required|url',
            'cover_image_url' => 'nullable|url',
            'duration' => 'nullable|string|max:50',
            'is_published' => 'nullable|boolean',
        ]);
        
        if (!isset($validated['is_published'])) {
            $validated['is_published'] = true;
        }

        $music = Music::create($validated);
        return response()->json($music, Response::HTTP_CREATED);
    }

    public function update(Request $request, Music $music)
    {
        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'artist' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'file_url' => 'sometimes|required|url',
            'cover_image_url' => 'nullable|url',
            'duration' => 'nullable|string|max:50',
            'is_published' => 'boolean',
        ]);

        $music->update($validated);
        return response()->json($music);
    }

    public function destroy(Music $music)
    {
        $music->delete();
        return response()->json(['deleted' => true]);
    }
}
