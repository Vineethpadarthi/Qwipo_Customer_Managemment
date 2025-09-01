@echo off
echo 🚀 Starting Qwipo CRUD Assessment Deployment...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

echo ✅ Node.js version: 
node --version

REM Install dependencies
echo 📦 Installing dependencies...
call npm run install-all

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

REM Build the React app
echo 🔨 Building React application...
cd client
call npm run build

if %errorlevel% neq 0 (
    echo ❌ Failed to build React application
    pause
    exit /b 1
)

cd ..

echo ✅ React application built successfully

REM Create logs directory
echo 📁 Creating logs directory...
if not exist "server\logs" mkdir server\logs

echo ✅ Logs directory created

REM Start the application
echo 🎉 Deployment completed successfully!
echo.
echo To start the application:
echo   Development mode: npm run dev
echo   Production mode: npm start
echo.
echo Access the application at:
echo   Frontend: http://localhost:3000
echo   Backend API: http://localhost:5000
echo   Health Check: http://localhost:5000/api/health
echo.
echo 📋 Available commands:
echo   npm run dev          - Start development servers
echo   npm run server       - Start backend server only
echo   npm run client       - Start frontend only
echo   npm run build        - Build for production
echo   npm run test         - Run tests
echo   npm start            - Start production server
echo.
echo 🔧 For testing:
echo   cd server ^&^& npm test
echo.
echo Happy coding! 🎯
pause
