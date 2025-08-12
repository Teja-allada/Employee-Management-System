#!/bin/bash

echo "🚀 Starting Employee Management System..."

# Kill any existing processes on ports 3000 and 3001
echo "🔄 Cleaning up existing processes..."
pkill -f "node.*index.js" 2>/dev/null
pkill -f "react-scripts" 2>/dev/null

# Wait a moment for processes to stop
sleep 2

# Start backend server
echo "📡 Starting backend server on port 3001..."
cd server && node index.js &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend client
echo "🌐 Starting frontend client on port 3000..."
cd ../client && npm start &
FRONTEND_PID=$!

echo ""
echo "✅ Both services are starting..."
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend API: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
