# Porto PKL - Backend Setup Script (PowerShell)
# Run this script from project root to setup backend

param(
    [switch]$UseMySql = $false,
    [string]$DbHost = "127.0.0.1",
    [string]$DbPort = "3306",
    [string]$DbName = "db_porto_pkl",
    [string]$DbUser = "root",
    [string]$DbPass = ""
)

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Porto PKL - Backend Setup" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

$backendPath = Join-Path (Get-Location) "backend"
Set-Location $backendPath

# Function to run command and check result
function Run-Command {
    param([string]$Command, [string]$Description)
    Write-Host $Description -ForegroundColor Yellow
    Invoke-Expression $Command
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: $Description failed" -ForegroundColor Red
        exit 1
    }
}

# Install dependencies
if (-not (Test-Path "vendor")) {
    Run-Command "composer install" "Installing Composer dependencies..."
}

if (-not (Test-Path "node_modules")) {
    Run-Command "npm install" "Installing npm dependencies..."
}

# Setup .env file
if (-not (Test-Path ".env")) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
    
    if ($UseMySql) {
        Write-Host "Configuring for MySQL..." -ForegroundColor Yellow
        
        # Replace database config in .env
        $envContent = Get-Content ".env" -Raw
        $envContent = $envContent -replace "DB_CONNECTION=sqlite", "DB_CONNECTION=mysql"
        $envContent = $envContent -replace "# DB_CONNECTION=mysql", "DB_CONNECTION=mysql"
        $envContent = $envContent -replace "DB_HOST=.+", "DB_HOST=$DbHost"
        $envContent = $envContent -replace "DB_PORT=.+", "DB_PORT=$DbPort"
        $envContent = $envContent -replace "DB_DATABASE=.+", "DB_DATABASE=$DbName"
        $envContent = $envContent -replace "DB_USERNAME=.+", "DB_USERNAME=$DbUser"
        $envContent = $envContent -replace "DB_PASSWORD=.+", "DB_PASSWORD=$DbPass"
        
        Set-Content ".env" $envContent
    } else {
        Write-Host "Using SQLite for development..." -ForegroundColor Green
        # Ensure SQLite config
        $envContent = Get-Content ".env" -Raw
        if ($envContent -notmatch "DB_CONNECTION=sqlite") {
            $envContent = $envContent -replace "DB_CONNECTION=mysql", "DB_CONNECTION=sqlite"
        }
        Set-Content ".env" $envContent
    }
}

# Generate app key
Write-Host "Generating application key..." -ForegroundColor Yellow
php artisan key:generate --force

# Create database file for SQLite
if (-not $UseMySql) {
    $dbFile = Join-Path (Get-Location) "database\database.sqlite"
    if (-not (Test-Path $dbFile)) {
        Write-Host "Creating SQLite database file..." -ForegroundColor Yellow
        New-Item -ItemType File -Path $dbFile -Force | Out-Null
    }
}

# Run migrations
Write-Host "Running database migrations..." -ForegroundColor Yellow
php artisan migrate --force
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Migrations failed. Check database configuration in .env" -ForegroundColor Red
    exit 1
}

# Create storage symlink
Write-Host "Creating storage symlink..." -ForegroundColor Yellow
php artisan storage:link

# Seed database
Write-Host "Seeding database with sample data..." -ForegroundColor Yellow
php artisan db:seed
if ($LASTEXITCODE -ne 0) {
    Write-Host "Warning: Database seeding failed (optional step)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Start backend server:" -ForegroundColor White
Write-Host "   php artisan serve" -ForegroundColor Gray
Write-Host ""
Write-Host "2. In another terminal, start frontend:" -ForegroundColor White
Write-Host "   cd frontend" -ForegroundColor Gray
Write-Host "   npm install" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Open browser to http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "For MySQL setup, run:" -ForegroundColor Yellow
Write-Host "   .\setup.ps1 -UseMySql -DbHost 127.0.0.1 -DbName db_porto_pkl" -ForegroundColor Gray
