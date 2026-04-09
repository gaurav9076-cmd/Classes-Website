@echo off
echo ========================================
echo    CP Acharya Classes - Backend Setup
echo ========================================
echo.

echo Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo Node.js found! Version:
node --version
echo.

echo Checking if MongoDB is running...
echo Please ensure MongoDB is running on your system
echo If using MongoDB Atlas, update config.env with your connection string
echo.

echo Installing dependencies...
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo Dependencies installed successfully!
echo.
echo IMPORTANT: Before starting the server:
echo 1. Update config.env with your credentials
echo 2. Ensure MongoDB is running
echo 3. Set up Cloudinary account for image uploads
echo 4. Configure Gmail for email notifications
echo.

echo Starting the server...
echo Server will be available at: http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause


