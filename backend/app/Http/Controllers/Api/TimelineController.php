<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Timeline;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class TimelineController extends Controller
{
    public function index()
    {
        $timelines = Timeline::orderBy('order')->orderBy('created_at')->get();
        return response()->json($timelines);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date' => 'nullable|date',
            'date_end' => 'nullable|date',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string',
            'order' => 'nullable|integer',
        ]);
        
        // Convert empty strings to null for dates
        if (isset($validated['date']) && $validated['date'] === '') {
            $validated['date'] = null;
        }
        if (isset($validated['date_end']) && $validated['date_end'] === '') {
            $validated['date_end'] = null;
        }
        
        // Validate date_end is after or equal to date if both are provided
        if (!empty($validated['date']) && !empty($validated['date_end']) && $validated['date_end'] < $validated['date']) {
            return response()->json(['error' => 'Tanggal selesai harus sama atau setelah tanggal mulai'], 422);
        }

        // Auto-set order if not provided
        if (!isset($validated['order'])) {
            $maxOrder = Timeline::max('order') ?? 0;
            $validated['order'] = $maxOrder + 1;
        }

        $timeline = Timeline::create($validated);
        return response()->json($timeline, Response::HTTP_CREATED);
    }

    public function update(Request $request, Timeline $timeline)
    {
        $validated = $request->validate([
            'date' => 'nullable|date',
            'date_end' => 'nullable|date',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'image_url' => 'nullable|string',
            'order' => 'nullable|integer',
        ]);
        
        // Convert empty strings to null for dates
        if (isset($validated['date']) && $validated['date'] === '') {
            $validated['date'] = null;
        }
        if (isset($validated['date_end']) && $validated['date_end'] === '') {
            $validated['date_end'] = null;
        }
        
        // Validate date_end is after or equal to date if both are provided
        if (!empty($validated['date']) && !empty($validated['date_end']) && $validated['date_end'] < $validated['date']) {
            return response()->json(['error' => 'Tanggal selesai harus sama atau setelah tanggal mulai'], 422);
        }

        $timeline->update($validated);
        return response()->json($timeline);
    }

    public function destroy(Timeline $timeline)
    {
        $timeline->delete();
        return response()->json(['deleted' => true]);
    }
}
