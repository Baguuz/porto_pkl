<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\UploadController;
use App\Http\Controllers\Api\TimelineController;
use App\Http\Controllers\Api\MusicController;

Route::get('/test', function () {
    return ['message' => 'API connected!'];
});

// Public read routes
Route::get('/projects', [ProjectController::class, 'index']);
Route::get('/projects/{project}', [ProjectController::class, 'show']);
Route::get('/timelines', [TimelineController::class, 'index']);
Route::get('/musics', [MusicController::class, 'index']);
Route::get('/musics/{music}', [MusicController::class, 'show']);

// Auth
Route::post('/login', [AuthController::class, 'login']);

// Public profile read
Route::get('/profile', [ProfileController::class, 'show']);

// Protected routes
Route::middleware('auth.token')->group(function () {
	Route::post('/logout', [AuthController::class, 'logout']);
	Route::get('/me', [AuthController::class, 'me']);

	// Protected project routes
	Route::post('/projects', [ProjectController::class, 'store']);
	Route::put('/projects/{project}', [ProjectController::class, 'update']);
	Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

	// Profile
	Route::post('/profile', [ProfileController::class, 'upsert']);

	// Timeline routes
	Route::post('/timelines', [TimelineController::class, 'store']);
	Route::put('/timelines/{timeline}', [TimelineController::class, 'update']);
	Route::delete('/timelines/{timeline}', [TimelineController::class, 'destroy']);

	// Music routes
	Route::post('/musics', [MusicController::class, 'store']);
	Route::put('/musics/{music}', [MusicController::class, 'update']);
	Route::delete('/musics/{music}', [MusicController::class, 'destroy']);

	// Uploads
	Route::post('/upload', [UploadController::class, 'store']);
});
