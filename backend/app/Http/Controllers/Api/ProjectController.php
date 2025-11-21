<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Schema;

class ProjectController extends Controller
{
	public function index()
	{
		$q = Project::query();
		$search = request('search');
		$isPublished = request('is_published');
		if ($search) {
			$q->where(function ($qq) use ($search) {
				$qq->where('title', 'like', "%$search%")
					->orWhere('description', 'like', "%$search%")
					->orWhere('tags', 'like', "%$search%");
			});
		}
		if (!is_null($isPublished) && Schema::hasColumn('projects', 'is_published')) {
			// Handle string "1", "0", "true", "false" or boolean
			$published = filter_var($isPublished, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
			if ($published !== null) {
				$q->where('is_published', $published);
			}
		}
		return response()->json($q->latest()->get());
	}

	public function show(Project $project)
	{
		return response()->json($project);
	}

	public function store(Request $request)
	{
		$validated = $request->validate([
			'title' => 'required|string|max:255',
			'description' => 'nullable|string',
			'link' => 'nullable|url',
			'image_url' => 'nullable|url',
			'tags' => 'nullable|string',
			'is_published' => 'nullable|boolean',
		]);
		
		// Default to published if not specified
		if (!isset($validated['is_published'])) {
			$validated['is_published'] = true;
		}

		$project = Project::create($validated);
		return response()->json($project, Response::HTTP_CREATED);
	}

	public function update(Request $request, Project $project)
	{
		$validated = $request->validate([
			'title' => 'sometimes|required|string|max:255',
			'description' => 'nullable|string',
			'link' => 'nullable|url',
			'image_url' => 'nullable|url',
			'tags' => 'nullable|string',
			'is_published' => 'boolean',
		]);

		$project->update($validated);
		return response()->json($project);
	}

	public function destroy(Project $project)
	{
		$project->delete();
		return response()->json(['deleted' => true]);
	}
}




