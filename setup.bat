@echo off
REM Setup Laravel Backend - Windows Batch Script

cd /d "%~dp0backend"

echo.
echo ================================
echo Porto PKL - Backend Setup
echo ================================
echo.

REM Check if vendor folder exists
if not exist vendor\ (
    echo Installing Composer dependencies...
    call composer install
    if errorlevel 1 (
        echo ERROR: Composer install failed
        pause
        exit /b 1
    )
)

REM Check if node_modules exists
if not exist node_modules\ (
    echo Installing npm dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: npm install failed
        pause
        exit /b 1
    )
)

REM Copy .env if not exists
if not exist .env (
    echo Creating .env file...
    copy .env.example .env
    if errorlevel 1 (
        echo ERROR: Failed to copy .env
        pause
        exit /b 1
    )
)

REM Generate app key if needed
echo Generating application key...
call php artisan key:generate --force

REM Create database file if using SQLite
if not exist database\database.sqlite (
    echo Creating SQLite database...
    type nul > database\database.sqlite
)

REM Run migrations
echo Running migrations...
call php artisan migrate --force
if errorlevel 1 (
    echo ERROR: Migrations failed - check .env database config
    pause
    exit /b 1
)

REM Create storage symlink
echo Creating storage symlink...
call php artisan storage:link

REM Seed database (optional)
echo Seeding database with sample data...
call php artisan db:seed
if errorlevel 1 (
    echo Warning: Database seed failed (this is optional)
)

echo.
echo ================================
echo Setup Complete!
echo ================================
echo.
echo To start the development server, run:
echo   php artisan serve
echo.
echo Frontend (in separate terminal):
echo   cd frontend
echo   npm install
echo   npm run dev
echo.
pause
