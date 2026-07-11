@echo off
REM Jimwas Enterprises POS - Production Deployment Script (Windows)
REM This script prepares your application for production deployment to Vercel

setlocal enabledelayedexpansion

echo.
echo Jimwas Enterprises POS - Deployment Script
echo ============================================
echo.

REM Check Node.js version
echo Checking Node.js version...
node -v || (
    echo ERROR: Node.js is not installed. Please install Node.js from https://nodejs.org/
    exit /b 1
)

REM Install dependencies
echo.
echo Installing dependencies...
call npm ci || (
    echo ERROR: Failed to install dependencies.
    exit /b 1
)

REM Type checking
echo.
echo Running TypeScript type checking...
call npm run typecheck || (
    echo ERROR: TypeScript errors found. Please fix them before deploying.
    exit /b 1
)

REM Linting
echo.
echo Running ESLint...
call npm run lint
if errorlevel 1 (
    echo WARNING: ESLint warnings found. Continuing...
)

REM Build
echo.
echo Building application...
call npm run build || (
    echo ERROR: Build failed. Please fix errors before deploying.
    exit /b 1
)

REM Check build output
if not exist "dist" (
    echo ERROR: Build output directory not found!
    exit /b 1
)

echo.
echo Build output created successfully.
echo.

REM Check for environment variables
echo Checking environment variables...
if "!VITE_SUPABASE_URL!"=="" (
    echo ERROR: VITE_SUPABASE_URL is not set
    echo Please set the environment variable before deploying.
    exit /b 1
)

if "!VITE_SUPABASE_ANON_KEY!"=="" (
    echo ERROR: VITE_SUPABASE_ANON_KEY is not set
    echo Please set the environment variable before deploying.
    exit /b 1
)

echo OK - VITE_SUPABASE_URL is set
echo OK - VITE_SUPABASE_ANON_KEY is set

REM Success message
echo.
echo ============================================
echo Application is ready for deployment!
echo ============================================
echo.
echo Next steps:
echo 1. Go to https://vercel.com
echo 2. Select your 'jimwasenterprises-pos' project
echo 3. Verify environment variables in Settings
echo 4. Click 'Deploy' or trigger deployment from Git push
echo.
echo For more information, see: PRODUCTION_DEPLOYMENT.md
echo.

endlocal
