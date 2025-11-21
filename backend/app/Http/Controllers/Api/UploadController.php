<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Http\Response;

class UploadController extends Controller
{
    public function store(Request $request)
    {
        $folder = trim($request->input('folder', 'uploads'), '/');
        
        // Determine validation rules based on folder
        $isAudioFolder = in_array($folder, ['music', 'musics', 'audio', 'audios']);
        $isImageFolder = in_array($folder, ['avatars', 'projects', 'company', 'timeline', 'music-covers', 'covers']);
        
        if ($isAudioFolder) {
            // Audio file validation - check extension first, then validate
            $file = $request->file('file');
            $extension = strtolower($file->getClientOriginalExtension());
            $allowedAudioExtensions = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'webm', 'mpga'];
            
            // Check extension first
            if (!in_array($extension, $allowedAudioExtensions)) {
                return response()->json([
                    'message' => 'Invalid file type. Please upload an audio file (MP3, WAV, OGG, M4A, AAC, FLAC, or WEBM).',
                    'errors' => ['file' => ['The file must be a valid audio file.']]
                ], 422);
            }
            
            // Then validate size
            $request->validate([
                'file' => 'required|file|max:51200', // 50MB max for audio
                'folder' => 'nullable|string|max:64',
            ], [
                'file.max' => 'The file size must not exceed 50MB.',
            ]);
        } elseif ($isImageFolder) {
            // Image file validation
            $request->validate([
                'file' => 'required|file|mimes:jpg,jpeg,png,webp,gif|max:4096', // 4MB max for images
                'folder' => 'nullable|string|max:64',
            ]);
        } else {
            // Default validation - accept both images and audio
            $request->validate([
                'file' => 'required|file|mimes:jpg,jpeg,png,webp,gif,mp3,wav,ogg,m4a,aac,flac,webm,mpga|max:51200',
                'folder' => 'nullable|string|max:64',
            ]);
        }
        
        // Try to store the file
        try {

            // Store to public disk explicitly
            $path = $request->file('file')->store($folder, 'public');
            
            // Generate URL manually to ensure correct format
            // Path format: "avatars/filename.jpg" or "uploads/filename.jpg"
            // We need: "/storage/avatars/filename.jpg"
            $relativePath = '/storage/' . $path;
            
            // Generate absolute URL using APP_URL
            $baseUrl = rtrim(config('app.url', 'http://localhost:8000'), '/');
            $absoluteUrl = $baseUrl . $relativePath;

            return response()->json([
                'url' => $absoluteUrl,
                'path' => $path,
                'relative' => $relativePath,
                'debug' => [
                    'base_url' => $baseUrl,
                    'folder' => $folder,
                    'stored_path' => $path,
                ],
            ], Response::HTTP_CREATED);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to upload file: ' . $e->getMessage(),
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}



