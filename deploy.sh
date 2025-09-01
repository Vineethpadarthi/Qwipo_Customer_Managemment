#!/bin/bash

# Qwipo CRUD Assessment Deployment Script

echo "🚀 Starting Qwipo CRUD Assessment Deployment..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 14 ]; then
    echo "❌ Node.js version 14 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm run install-all

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Build the React app
echo "🔨 Building React application..."
cd client
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Failed to build React application"
    exit 1
fi

cd ..

echo "✅ React application built successfully"

# Create logs directory
echo "📁 Creating logs directory..."
mkdir -p server/logs

# Set permissions
chmod +x server/index.js

echo "✅ Logs directory created"

# Start the application
echo "🎉 Deployment completed successfully!"
echo ""
echo "To start the application:"
echo "  Development mode: npm run dev"
echo "  Production mode: npm start"
echo ""
echo "Access the application at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:5000"
echo "  Health Check: http://localhost:5000/api/health"
echo ""
echo "📋 Available commands:"
echo "  npm run dev          - Start development servers"
echo "  npm run server       - Start backend server only"
echo "  npm run client       - Start frontend only"
echo "  npm run build        - Build for production"
echo "  npm run test         - Run tests"
echo "  npm start            - Start production server"
echo ""
echo "🔧 For testing:"
echo "  cd server && npm test"
echo ""
echo "Happy coding! 🎯"
