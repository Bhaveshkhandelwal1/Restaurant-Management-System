#!/bin/bash

# Stop all running services

echo "🛑 Stopping QR Restaurant Management System..."

if [ -f "logs/pids.txt" ]; then
    while read pid; do
        if kill -0 "$pid" 2>/dev/null; then
            echo "Stopping process $pid..."
            kill "$pid"
        fi
    done < logs/pids.txt
    rm logs/pids.txt
    echo "✅ All services stopped"
else
    echo "No PID file found. Manually stopping services on ports 4000, 5173, 5174..."
    
    # Kill processes on specific ports
    lsof -ti:4000 | xargs kill -9 2>/dev/null
    lsof -ti:5173 | xargs kill -9 2>/dev/null
    lsof -ti:5174 | xargs kill -9 2>/dev/null
    
    echo "✅ Done"
fi

