<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Configure storage for uploads
        $this->configureStorage();
    }

    /**
     * Configure storage disk for public uploads
     */
    private function configureStorage(): void
    {
        // Ensure storage symlink exists
        $linkPath = public_path('storage');
        $storagePath = storage_path('app/public');
        
        if (!file_exists($linkPath) && is_dir($storagePath)) {
            try {
                if (PHP_OS_FAMILY !== 'Windows') {
                    symlink($storagePath, $linkPath);
                } else {
                    // Windows: create junction
                    exec("mklink /J \"$linkPath\" \"$storagePath\"");
                }
            } catch (\Exception $e) {
                // Symlink already exists or failed - continue anyway
            }
        }
    }
}
