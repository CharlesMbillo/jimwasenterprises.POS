#!/bin/bash

# Jimwas Enterprises POS - Production Deployment Script
# This script prepares your application for production deployment to Vercel

set -e

echo "🚀 Jimwas Enterprises POS - Deployment Script"
echo "=============================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check Node.js version
echo -e "${YELLOW}Checking Node.js version...${NC}"
node_version=$(node -v)
echo "Node.js version: $node_version"

# Install dependencies
echo -e "${YELLOW}Installing dependencies...${NC}"
npm ci

# Type checking
echo -e "${YELLOW}Running TypeScript type checking...${NC}"
npm run typecheck || {
    echo -e "${RED}TypeScript errors found. Please fix them before deploying.${NC}"
    exit 1
}

# Linting
echo -e "${YELLOW}Running ESLint...${NC}"
npm run lint || {
    echo -e "${YELLOW}ESLint warnings found. Continuing...${NC}"
}

# Build
echo -e "${YELLOW}Building application...${NC}"
npm run build || {
    echo -e "${RED}Build failed. Please fix errors before deploying.${NC}"
    exit 1
}

# Check build output
if [ ! -d "dist" ]; then
    echo -e "${RED}Build output directory not found!${NC}"
    exit 1
fi

echo -e "${YELLOW}Build output size:${NC}"
du -sh dist

# Check for environment variables
echo -e "${YELLOW}Checking environment variables...${NC}"
if [ -z "$VITE_SUPABASE_URL" ]; then
    echo -e "${RED}Error: VITE_SUPABASE_URL is not set${NC}"
    exit 1
fi

if [ -z "$VITE_SUPABASE_ANON_KEY" ]; then
    echo -e "${RED}Error: VITE_SUPABASE_ANON_KEY is not set${NC}"
    exit 1
fi

echo -e "${GREEN}✓ VITE_SUPABASE_URL is set${NC}"
echo -e "${GREEN}✓ VITE_SUPABASE_ANON_KEY is set${NC}"

# Git checks
echo -e "${YELLOW}Checking Git status...${NC}"
if [ -z "$(git status --porcelain)" ]; then
    echo -e "${GREEN}✓ No uncommitted changes${NC}"
else
    echo -e "${YELLOW}⚠ Uncommitted changes detected:${NC}"
    git status --short
    read -p "Continue deployment anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check if on main branch
current_branch=$(git rev-parse --abbrev-ref HEAD)
if [ "$current_branch" != "main" ]; then
    echo -e "${RED}You are on branch '$current_branch'. Deploy from 'main' branch.${NC}"
    exit 1
fi

echo -e "${YELLOW}Checking for latest commits...${NC}"
git fetch origin
if [ "$(git rev-list --count origin/main..HEAD)" -gt 0 ]; then
    echo -e "${YELLOW}You have commits not pushed to origin.${NC}"
    read -p "Push commits to origin before deploying? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git push origin main
    fi
fi

# Success message
echo ""
echo -e "${GREEN}✓ Application is ready for deployment!${NC}"
echo ""
echo "Next steps:"
echo "1. Go to https://vercel.com"
echo "2. Select your 'jimwasenterprises-pos' project"
echo "3. Verify environment variables in Settings"
echo "4. Click 'Deploy' or trigger deployment from Git push"
echo ""
echo "Deployment will start automatically when you push to main branch."
echo ""
echo "For more information, see: PRODUCTION_DEPLOYMENT.md"
