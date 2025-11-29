#!/bin/bash

# QR Restaurant Management System - Startup Script
# This script starts all three services (backend, customer frontend, admin frontend)

echo "🚀 Starting QR Restaurant Management System..."
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env file exists
if [ ! -f "config/.env" ]; then
    echo -e "${RED}❌ Error: config/.env file not found!${NC}"
    echo ""
    echo "Please create config/.env from config/env.sample:"
    echo "  cp config/env.sample config/.env"
    echo "  Then edit config/.env with your database credentials"
    exit 1
fi

echo -e "${GREEN}✅ Environment file found${NC}"
echo ""

# Function to check if a port is in use
check_port() {
    lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1
}

# Check ports
echo "Checking ports..."
if check_port 4000; then
    echo -e "${YELLOW}⚠️  Port 4000 is already in use (backend)${NC}"
fi
if check_port 5173; then
    echo -e "${YELLOW}⚠️  Port 5173 is already in use (customer app)${NC}"
fi
if check_port 5174; then
    echo -e "${YELLOW}⚠️  Port 5174 is already in use (admin app)${NC}"
fi
echo ""

# Start services in background
echo "Starting services..."
echo ""

# Start Backend
echo -e "${GREEN}📦 Starting Backend (port 4000)...${NC}"
cd backend
npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..
echo "Backend PID: $BACKEND_PID"
sleep 3

# Start Customer Frontend
echo -e "${GREEN}📱 Starting Customer App (port 5173)...${NC}"
cd frontend-customer
npm run dev > ../logs/customer.log 2>&1 &
CUSTOMER_PID=$!
cd ..
echo "Customer App PID: $CUSTOMER_PID"
sleep 2

# Start Admin Frontend
echo -e "${GREEN}⚙️  Starting Admin App (port 5174)...${NC}"
cd frontend-admin
npm run dev > ../logs/admin.log 2>&1 &
ADMIN_PID=$!
cd ..
echo "Admin App PID: $ADMIN_PID"
sleep 2

# Create logs directory if it doesn't exist
mkdir -p logs

# Save PIDs to file for easy stopping
echo "$BACKEND_PID" > logs/pids.txt
echo "$CUSTOMER_PID" >> logs/pids.txt
echo "$ADMIN_PID" >> logs/pids.txt

echo ""
echo -e "${GREEN}✨ All services started!${NC}"
echo ""
echo "📍 Access Points:"
echo "  Customer App:  http://localhost:5173"
echo "  Admin App:     http://localhost:5174"
echo "  Backend API:   http://localhost:4000/api"
echo ""
echo "📋 Logs are in the 'logs' directory"
echo ""
echo "🛑 To stop all services, run: ./stop.sh"
echo "   Or manually kill PIDs: $BACKEND_PID $CUSTOMER_PID $ADMIN_PID"
echo ""

