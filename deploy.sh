#!/bin/bash

# =============================================================================
# AIRBnB Platform - Production Deployment Script
# =============================================================================
# This script handles the complete deployment process for:
# - Frontend (Next.js on Vercel)
# - Backend (Node.js on Railway/Render)
# - Database setup and migrations
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}    AIRBnB Platform Deployment Script      ${NC}"
echo -e "${BLUE}============================================${NC}"
echo ""

# Check for required tools
check_requirements() {
    echo -e "${YELLOW}Checking requirements...${NC}"
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js is not installed${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ Node.js $(node -v)${NC}"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm is not installed${NC}"
        exit 1
    fi
    echo -e "${GREEN}✓ npm $(npm -v)${NC}"
    
    # Check if psql is available for database operations
    if command -v psql &> /dev/null; then
        echo -e "${GREEN}✓ PostgreSQL client available${NC}"
    else
        echo -e "${YELLOW}⚠ PostgreSQL client not found (optional)${NC}"
    fi
    
    echo ""
}

# Deploy backend
deploy_backend() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}    BACKEND DEPLOYMENT                     ${NC}"
    echo -e "${BLUE}============================================${NC}"
    
    cd bnb-backend
    
    # Install dependencies
    echo -e "${YELLOW}Installing backend dependencies...${NC}"
    npm install
    
    # Generate Prisma client
    echo -e "${YELLOW}Generating Prisma client...${NC}"
    npx prisma generate --schema=./prisma/schema.prisma
    
    # Run migrations (for production, use migrate deploy)
    echo -e "${YELLOW}Running database migrations...${NC}"
    if [ -n "$DATABASE_URL" ]; then
        npx prisma migrate deploy --schema=./prisma/schema.prisma
    else
        echo -e "${YELLOW}⚠ DATABASE_URL not set, skipping migrations${NC}"
        echo -e "${YELLOW}  Run manually: npx prisma migrate deploy${NC}"
    fi
    
    # Seed production data
    echo -e "${YELLOW}Seeding production data...${NC}"
    echo -e "${YELLOW}  Run manually: npm run seed:production${NC}"
    
    # Build TypeScript
    echo -e "${YELLOW}Building TypeScript...${NC}"
    npm run build
    
    cd ..
    echo -e "${GREEN}✓ Backend ready for deployment${NC}"
    echo ""
}

# Deploy frontend
deploy_frontend() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}    FRONTEND DEPLOYMENT                    ${NC}"
    echo -e "${BLUE}============================================${NC}"
    
    # Install dependencies
    echo -e "${YELLOW}Installing frontend dependencies...${NC}"
    npm install
    
    # Build the Next.js app
    echo -e "${YELLOW}Building Next.js application...${NC}"
    npm run build
    
    echo -e "${GREEN}✓ Frontend ready for deployment${NC}"
    echo ""
}

# Deploy mobile
deploy_mobile() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}    MOBILE APP DEPLOYMENT                  ${NC}"
    echo -e "${BLUE}============================================${NC}"
    
    cd bnb-mobile
    
    # Install dependencies
    echo -e "${YELLOW}Installing mobile dependencies...${NC}"
    npm install
    
    echo -e "${GREEN}✓ Mobile app ready${NC}"
    echo ""
    echo -e "${YELLOW}To build for production:${NC}"
    echo -e "  iOS:     ${BLUE}eas build --platform ios${NC}"
    echo -e "  Android: ${BLUE}eas build --platform android${NC}"
    echo ""
    
    cd ..
}

# Show environment checklist
show_env_checklist() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}    ENVIRONMENT VARIABLES CHECKLIST        ${NC}"
    echo -e "${BLUE}============================================${NC}"
    echo ""
    echo -e "${YELLOW}Required for Backend:${NC}"
    echo "  □ DATABASE_URL - PostgreSQL connection string"
    echo "  □ JWT_SECRET - Secret for JWT tokens"
    echo "  □ FRONTEND_URL - Your frontend URL for CORS"
    echo ""
    echo -e "${YELLOW}Required for Frontend:${NC}"
    echo "  □ NEXT_PUBLIC_API_URL - Backend API URL"
    echo "  □ NEXT_PUBLIC_GOOGLE_CLIENT_ID - Google OAuth"
    echo "  □ NEXT_PUBLIC_MAPBOX_TOKEN - Mapbox maps"
    echo ""
    echo -e "${YELLOW}Payment Processing:${NC}"
    echo "  □ MPESA_* keys for Kenya payments"
    echo "  □ STRIPE_* keys for international payments"
    echo ""
    echo -e "${YELLOW}Optional Services:${NC}"
    echo "  □ SENDGRID_API_KEY - Email notifications"
    echo "  □ CLOUDINARY_* - Image uploads"
    echo "  □ SENTRY_DSN - Error tracking"
    echo "  □ OPENWEATHER_API_KEY - Weather data"
    echo ""
}

# Show deployment instructions
show_instructions() {
    echo -e "${BLUE}============================================${NC}"
    echo -e "${BLUE}    DEPLOYMENT INSTRUCTIONS                ${NC}"
    echo -e "${BLUE}============================================${NC}"
    echo ""
    echo -e "${GREEN}Backend Deployment (Railway/Render):${NC}"
    echo "  1. Push code to GitHub"
    echo "  2. Connect repository to Railway/Render"
    echo "  3. Set environment variables in dashboard"
    echo "  4. Deploy command: npm run start"
    echo ""
    echo -e "${GREEN}Frontend Deployment (Vercel):${NC}"
    echo "  1. Push code to GitHub"
    echo "  2. Import project in Vercel"
    echo "  3. Set environment variables"
    echo "  4. Deploy automatically on push"
    echo ""
    echo -e "${GREEN}Mobile App (Expo EAS):${NC}"
    echo "  1. Install EAS CLI: npm install -g eas-cli"
    echo "  2. Login to Expo: eas login"
    echo "  3. Configure: eas build:configure"
    echo "  4. Build: eas build --platform all"
    echo "  5. Submit: eas submit --platform all"
    echo ""
    echo -e "${GREEN}Database Setup:${NC}"
    echo "  1. Create PostgreSQL database"
    echo "  2. Set DATABASE_URL environment variable"
    echo "  3. Run migrations: npx prisma migrate deploy"
    echo "  4. Seed data: npm run seed:production"
    echo ""
}

# Main execution
main() {
    case "$1" in
        "backend")
            check_requirements
            deploy_backend
            ;;
        "frontend")
            check_requirements
            deploy_frontend
            ;;
        "mobile")
            check_requirements
            deploy_mobile
            ;;
        "all")
            check_requirements
            deploy_backend
            deploy_frontend
            deploy_mobile
            ;;
        "check")
            show_env_checklist
            ;;
        "help")
            show_instructions
            ;;
        *)
            echo "Usage: ./deploy.sh [command]"
            echo ""
            echo "Commands:"
            echo "  backend   - Deploy backend only"
            echo "  frontend  - Deploy frontend only"
            echo "  mobile    - Prepare mobile for deployment"
            echo "  all       - Deploy everything"
            echo "  check     - Show environment checklist"
            echo "  help      - Show deployment instructions"
            echo ""
            echo "Examples:"
            echo "  ./deploy.sh all       # Deploy everything"
            echo "  ./deploy.sh backend   # Deploy backend only"
            echo "  ./deploy.sh check     # Check environment variables"
            ;;
    esac
}

# Run main function with arguments
main "$@"