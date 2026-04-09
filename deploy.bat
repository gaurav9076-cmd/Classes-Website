@echo off
echo ========================================
echo    CP Acharya Classes - Deployment
echo ========================================
echo.

echo Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is installed
echo.

echo Checking if Vercel CLI is installed...
vercel --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Installing Vercel CLI...
    npm install -g vercel
    if %errorlevel% neq 0 (
        echo ❌ Failed to install Vercel CLI
        pause
        exit /b 1
    )
    echo ✅ Vercel CLI installed successfully
) else (
    echo ✅ Vercel CLI is already installed
)

echo.
echo ========================================
echo           Ready to Deploy!
echo ========================================
echo.
echo Before deploying, make sure you have:
echo 1. MongoDB Atlas account and connection string
echo 2. Cloudinary account and credentials
echo 3. Updated production.env with your values
echo.
echo Press any key to start deployment...
pause >nul

echo.
echo Starting deployment to Vercel...
echo.
vercel

echo.
echo ========================================
echo           Deployment Complete!
echo ========================================
echo.
echo Your website should now be live!
echo Check the URL provided above.
echo.
echo Next steps:
echo 1. Set environment variables in Vercel dashboard
echo 2. Test your website functionality
echo 3. Consider adding a custom domain
echo.
pause


