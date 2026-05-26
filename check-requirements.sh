#!/bin/bash

# VisionCare Pro - System Requirements Verification Script
# This script checks if all required software is installed and properly configured

echo "========================================"
echo "VisionCare Pro - System Check"
echo "========================================"
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counter for checks
PASSED=0
FAILED=0
WARNINGS=0

# Helper functions
check_command() {
    local cmd=$1
    local display_name=$2
    local min_version=$3
    
    if command -v $cmd &> /dev/null; then
        version=$($cmd --version 2>&1 | head -n 1)
        echo -e "${GREEN}✓${NC} $display_name: ${GREEN}INSTALLED${NC}"
        echo "  Version: $version"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $display_name: ${RED}NOT FOUND${NC}"
        ((FAILED++))
    fi
}

check_service_running() {
    local service=$1
    local port=$2
    
    if nc -z localhost $port 2>/dev/null; then
        echo -e "${GREEN}✓${NC} $service: ${GREEN}RUNNING${NC} (port $port)"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} $service: ${YELLOW}NOT RUNNING${NC} (expected on port $port)"
        ((WARNINGS++))
    fi
}

check_database() {
    local db_name=$1
    local db_user=$2
    
    if psql -U $db_user -d $db_name -c "SELECT 1" 2>/dev/null; then
        echo -e "${GREEN}✓${NC} Database '$db_name': ${GREEN}ACCESSIBLE${NC}"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} Database '$db_name': ${YELLOW}NOT ACCESSIBLE${NC}"
        ((WARNINGS++))
    fi
}

echo "📋 REQUIRED SOFTWARE"
echo "========================================"

# Check Node.js
echo ""
echo "1. JavaScript Runtime"
check_command "node" "Node.js" "20.0.0"

# Check npm
echo ""
echo "2. Package Manager"
check_command "npm" "npm" "10.0.0"

# Check Docker
echo ""
echo "3. Container Runtime"
check_command "docker" "Docker" "24.0.0"

# Check Docker Compose
check_command "docker-compose" "Docker Compose" "2.0.0"

# Check Git
echo ""
echo "4. Version Control"
check_command "git" "Git" "2.0.0"

# Check PostgreSQL client
echo ""
echo "5. Database Tools"
check_command "psql" "PostgreSQL Client" "15.0"

# Check Redis CLI
check_command "redis-cli" "Redis CLI" "7.0"

# Check curl (for API testing)
check_command "curl" "cURL" "7.0"

echo ""
echo "📦 DATABASE & SERVICES"
echo "========================================"

echo ""
echo "Checking database configuration..."
echo ""

# Check for .env file
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓${NC} Backend configuration (.env): ${GREEN}FOUND${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠${NC} Backend configuration (.env): ${YELLOW}NOT FOUND${NC}"
    echo "  → Run: cd backend && cp .env.example .env"
    ((WARNINGS++))
fi

if [ -f "frontend/.env.local" ]; then
    echo -e "${GREEN}✓${NC} Frontend configuration (.env.local): ${GREEN}FOUND${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠${NC} Frontend configuration (.env.local): ${YELLOW}NOT FOUND${NC}"
    echo "  → Run: cd frontend && cp .env.example .env.local"
    ((WARNINGS++))
fi

echo ""
echo "🔌 RUNNING SERVICES (Optional Check)"
echo "========================================"
echo ""
echo "Checking for running services on expected ports..."
echo "(These checks are optional - skip if using Docker)"
echo ""

# These are soft checks - not failures if not running
echo "PostgreSQL:"
if command -v pg_isready &> /dev/null; then
    if pg_isready -h localhost -p 5432 > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} PostgreSQL: ${GREEN}RUNNING${NC} (port 5432)"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} PostgreSQL: ${YELLOW}NOT RUNNING${NC}"
    fi
else
    echo -e "${YELLOW}⚠${NC} PostgreSQL: ${YELLOW}pg_isready NOT FOUND${NC}"
fi

echo ""
echo "Redis:"
if redis-cli ping > /dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Redis: ${GREEN}RUNNING${NC} (port 6379)"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠${NC} Redis: ${YELLOW}NOT RUNNING${NC}"
fi

echo ""
echo "🛠️  PROJECT STRUCTURE"
echo "========================================"
echo ""

# Check project structure
declare -a directories=("backend" "frontend" ".github")
for dir in "${directories[@]}"; do
    if [ -d "$dir" ]; then
        echo -e "${GREEN}✓${NC} $dir: ${GREEN}FOUND${NC}"
        ((PASSED++))
    else
        echo -e "${RED}✗${NC} $dir: ${RED}NOT FOUND${NC}"
        ((FAILED++))
    fi
done

declare -a files=("docker-compose.yml" "README.md" "DEPLOYMENT_GUIDE.md")
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file: ${GREEN}FOUND${NC}"
        ((PASSED++))
    else
        echo -e "${YELLOW}⚠${NC} $file: ${YELLOW}NOT FOUND${NC}"
        ((WARNINGS++))
    fi
done

echo ""
echo "📊 DEPENDENCY CHECK"
echo "========================================"
echo ""

echo "Checking backend dependencies..."
if [ -f "backend/package-lock.json" ]; then
    echo -e "${GREEN}✓${NC} Backend dependencies locked: ${GREEN}YES${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠${NC} Backend dependencies locked: ${YELLOW}NO${NC}"
    echo "  → Run: cd backend && npm install"
    ((WARNINGS++))
fi

echo ""
echo "Checking frontend dependencies..."
if [ -f "frontend/package-lock.json" ]; then
    echo -e "${GREEN}✓${NC} Frontend dependencies locked: ${GREEN}YES${NC}"
    ((PASSED++))
else
    echo -e "${YELLOW}⚠${NC} Frontend dependencies locked: ${YELLOW}NO${NC}"
    echo "  → Run: cd frontend && npm install"
    ((WARNINGS++))
fi

echo ""
echo "========================================"
echo "📈 SUMMARY"
echo "========================================"
echo ""
echo -e "${GREEN}Passed:${NC}   $PASSED"
echo -e "${YELLOW}Warnings:${NC} $WARNINGS"
echo -e "${RED}Failed:${NC}   $FAILED"
echo ""

if [ $FAILED -eq 0 ]; then
    if [ $WARNINGS -eq 0 ]; then
        echo -e "${GREEN}✓ All checks passed! Ready to run.${NC}"
        echo ""
        echo "🚀 Next steps:"
        echo "  1. Docker users: docker compose up --build"
        echo "  2. Local dev:"
        echo "     - Backend: cd backend && npm run dev"
        echo "     - Frontend: cd frontend && npm run dev"
    else
        echo -e "${YELLOW}⚠ Most checks passed, but review warnings above.${NC}"
        echo ""
        echo "💡 To fix warnings:"
        echo "  - Configure .env files"
        echo "  - Run npm install in backend and frontend"
        echo "  - Start PostgreSQL and Redis (if running locally)"
    fi
else
    echo -e "${RED}✗ Some required software is missing.${NC}"
    echo ""
    echo "📖 Please install missing packages. See DEPLOYMENT_GUIDE.md (Section 2-3)"
fi

echo ""
