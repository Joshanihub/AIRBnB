#!/bin/bash

# ============================================================================
# PRE-DEPLOYMENT-CHECKLIST.sh - Final Go/No-Go Verification
# ============================================================================
# Comprehensive pre-deployment checklist that runs all verification scripts
# and provides a final deployment readiness report.
#
# Usage: ./scripts/pre-deployment-checklist.sh
# Time: ~10 minutes
# ============================================================================

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

# Counters
CHECKS_PASSED=0
CHECKS_FAILED=0
WARNINGS=0

# ============================================================================
# Helper Functions
# ============================================================================

log_header() {
    echo ""
    echo -e "${CYAN}╔════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║ $1${NC}"
    echo -e "${CYAN}╚════════════════════════════════════════════════════════════╝${NC}"
}

log_section() {
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}▶ $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

check_pass() {
    echo -e "${GREEN}✅ $1${NC}"
    ((CHECKS_PASSED++))
}

check_fail() {
    echo -e "${RED}❌ $1${NC}"
    ((CHECKS_FAILED++))
}

check_warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

check_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# ============================================================================
# HEADER
# ============================================================================

log_header "   Hearth PRE-DEPLOYMENT CHECKLIST"
log_header "   Running comprehensive verification..."

echo ""
echo "This checklist will verify:"
echo "  • Code builds successfully"
echo "  • All environment variables are set"
echo "  • Database migrations are ready"
echo "  • Deployment configuration is correct"
echo "  • Security measures are in place"
echo ""
echo "Time: ~10 minutes"
echo ""

# ============================================================================
# STEP 1: Code Build Check
# ============================================================================

log_section "STEP 1: CODE BUILD VERIFICATION (3 min)"

echo ""
echo "Running: ./scripts/verify-build.sh"
echo ""

cd "$PROJECT_ROOT"

if bash "$SCRIPT_DIR/verify-build.sh" 2>&1 | tee /tmp/build-check.log; then
    check_pass "Frontend builds successfully"
    check_pass "Backend TypeScript compiles"
    check_pass "Mobile app type-checks"
    check_pass "All migrations present"
else
    check_fail "Build verification failed"
    echo ""
    echo "Output saved to /tmp/build-check.log"
    tail -20 /tmp/build-check.log
fi

# ============================================================================
# STEP 2: Environment Variables Check
# ============================================================================

log_section "STEP 2: ENVIRONMENT VARIABLES VERIFICATION (2 min)"

echo ""
echo "Running: ./scripts/verify-environment.sh"
echo ""

if bash "$SCRIPT_DIR/verify-environment.sh" 2>&1 | tee /tmp/env-check.log; then
    check_pass "All required environment variables configured"
else
    check_warn "Environment variables verification raised issues"
    echo ""
    echo "Check /tmp/env-check.log for details"
fi

# ============================================================================
# STEP 3: Database Check
# ============================================================================

log_section "STEP 3: DATABASE VERIFICATION (2 min)"

echo ""
echo "Running: ./scripts/verify-database.sh"
echo ""

if bash "$SCRIPT_DIR/verify-database.sh" 2>&1 | tee /tmp/db-check.log; then
    check_pass "Database migrations ready"
    check_pass "RLS policies defined"
else
    check_warn "Database verification found issues"
    echo ""
    echo "Check /tmp/db-check.log for details"
fi

# ============================================================================
# STEP 4: Deployment Configuration Check
# ============================================================================

log_section "STEP 4: DEPLOYMENT CONFIGURATION VERIFICATION"

echo ""
check_info "Checking deployment files..."

# Check Railway
if [ -f "$PROJECT_ROOT/railway.toml" ]; then
    check_pass "Railway configuration present (railway.toml)"
else
    check_warn "Railway configuration missing"
fi

# Check Vercel
if [ -f "$PROJECT_ROOT/vercel.json" ]; then
    check_pass "Vercel configuration present (vercel.json)"
else
    check_warn "Vercel configuration missing"
fi

# Check Docker
if [ -f "$PROJECT_ROOT/Dockerfile" ]; then
    check_pass "Backend Dockerfile present"
else
    check_warn "Backend Dockerfile missing"
fi

if [ -f "$PROJECT_ROOT/docker-compose.yml" ]; then
    check_pass "Docker Compose configuration present"
else
    check_warn "Docker Compose configuration missing"
fi

# Check Next.js config
if [ -f "$PROJECT_ROOT/next.config.js" ]; then
    check_pass "Next.js configuration present"
else
    check_fail "Next.js configuration missing"
fi

# ============================================================================
# STEP 5: Security Configuration Check
# ============================================================================

log_section "STEP 5: SECURITY CONFIGURATION VERIFICATION"

echo ""
check_info "Checking security measures..."

# Check for exposed secrets in code
echo "Scanning for exposed secrets..."
if grep -r "SUPABASE_SERVICE_ROLE_KEY" "$PROJECT_ROOT/src" 2>/dev/null; then
    check_fail "Service role key exposed in frontend code!"
else
    check_pass "No service role keys in frontend code"
fi

if grep -r "MPESA_CONSUMER_SECRET" "$PROJECT_ROOT/src" 2>/dev/null; then
    check_fail "M-Pesa secret exposed in frontend code!"
else
    check_pass "No payment secrets in frontend code"
fi

# Check for .env files in git
if [ -f "$PROJECT_ROOT/.env" ] || [ -f "$PROJECT_ROOT/.env.local" ]; then
    check_warn ".env files exist locally (should be in .gitignore)"
fi

# Check .gitignore
if grep -q "\.env" "$PROJECT_ROOT/.gitignore" 2>/dev/null; then
    check_pass ".env files are in .gitignore"
else
    check_warn ".env files may not be in .gitignore"
fi

# ============================================================================
# STEP 6: Documentation Check
# ============================================================================

log_section "STEP 6: DOCUMENTATION VERIFICATION"

echo ""
check_info "Checking documentation..."

DOCS=(
    "ENVIRONMENT_SETUP.md"
    "DEPLOYMENT_RUNBOOK.md"
    "USER_GUIDE.md"
    "ADMIN_GUIDE.md"
    "TROUBLESHOOTING.md"
)

for doc in "${DOCS[@]}"; do
    if [ -f "$PROJECT_ROOT/$doc" ]; then
        check_pass "$doc present"
    else
        check_warn "$doc missing (recommended)"
    fi
done

# ============================================================================
# STEP 7: Node Modules Check
# ============================================================================

log_section "STEP 7: DEPENDENCIES VERIFICATION"

echo ""
check_info "Checking node_modules..."

if [ -d "$PROJECT_ROOT/node_modules" ]; then
    check_pass "Frontend dependencies installed"
else
    check_warn "Frontend dependencies not installed (run: npm install)"
fi

if [ -d "$PROJECT_ROOT/bnb-backend/node_modules" ]; then
    check_pass "Backend dependencies installed"
else
    check_warn "Backend dependencies not installed (run: cd bnb-backend && npm install)"
fi

if [ -d "$PROJECT_ROOT/bnb-mobile/node_modules" ]; then
    check_pass "Mobile dependencies installed"
else
    check_warn "Mobile dependencies not installed (run: cd bnb-mobile && npm install)"
fi

# ============================================================================
# STEP 8: Port Availability Check
# ============================================================================

log_section "STEP 8: PORT AVAILABILITY VERIFICATION"

echo ""
check_info "Checking required ports..."

# Check port 3000 (frontend)
if command -v lsof &> /dev/null; then
    if ! lsof -i :3000 &> /dev/null; then
        check_pass "Port 3000 available (frontend)"
    else
        check_warn "Port 3000 may be in use"
    fi

    # Check port 4000 (backend)
    if ! lsof -i :4000 &> /dev/null; then
        check_pass "Port 4000 available (backend)"
    else
        check_warn "Port 4000 may be in use"
    fi
else
    check_info "Cannot check port availability (lsof not available)"
fi

# ============================================================================
# STEP 9: Git Status Check
# ============================================================================

log_section "STEP 9: VERSION CONTROL STATUS"

echo ""
check_info "Checking git status..."

cd "$PROJECT_ROOT"

# Check if git repo exists
if [ -d ".git" ]; then
    check_pass "Git repository detected"

    # Check for uncommitted changes
    if [ -z "$(git status --porcelain)" ]; then
        check_pass "All changes committed"
    else
        check_warn "Uncommitted changes detected:"
        git status --short | head -10
    fi
else
    check_warn "Not a git repository"
fi

# ============================================================================
# STEP 10: API Endpoints Check
# ============================================================================

log_section "STEP 10: BACKEND API VERIFICATION"

echo ""
check_info "Checking backend endpoints..."

if [ -d "$PROJECT_ROOT/bnb-backend/src/routes" ]; then
    ROUTE_COUNT=$(find "$PROJECT_ROOT/bnb-backend/src/routes" -name "*.ts" | wc -l)
    check_pass "Backend has $ROUTE_COUNT route files"
fi

if [ -d "$PROJECT_ROOT/bnb-backend/src/controllers" ]; then
    CONTROLLER_COUNT=$(find "$PROJECT_ROOT/bnb-backend/src/controllers" -name "*.ts" | wc -l)
    check_pass "Backend has $CONTROLLER_COUNT controller files"
fi

# ============================================================================
# FINAL SUMMARY REPORT
# ============================================================================

log_section "PRE-DEPLOYMENT CHECKLIST SUMMARY"

echo ""
echo "Results:"
echo -e "  ${GREEN}✅ Passed: $CHECKS_PASSED${NC}"
echo -e "  ${RED}❌ Failed: $CHECKS_FAILED${NC}"
echo -e "  ${YELLOW}⚠️  Warnings: $WARNINGS${NC}"
echo ""

# ============================================================================
# Deployment Readiness Decision
# ============================================================================

if [ $CHECKS_FAILED -eq 0 ]; then
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}🚀 READY FOR DEPLOYMENT${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "✅ All critical checks passed"
    echo ""

    if [ $WARNINGS -eq 0 ]; then
        echo "✅ No warnings"
        echo ""
        echo "Recommendation: PROCEED WITH DEPLOYMENT"
    else
        echo "⚠️  $WARNINGS warnings detected"
        echo ""
        echo "Recommendation: PROCEED (review warnings first)"
    fi

    echo ""
    echo "📋 NEXT STEPS FOR DEPLOYMENT:"
    echo ""
    echo "1. Choose deployment platform:"
    echo "   • Railway (recommended): Fast, requires no setup"
    echo "   • Vercel + Railway: Separate frontend/backend"
    echo "   • Docker + Cloud: Maximum control"
    echo ""
    echo "2. For Railway deployment:"
    log_code "   cd $PROJECT_ROOT"
    echo "   └─ Push to GitHub"
    echo "   └─ Link to Railway"
    echo "   └─ Set environment variables"
    echo "   └─ Deploy"
    echo ""
    echo "3. See DEPLOYMENT_RUNBOOK.md for step-by-step guide"
    echo ""
    echo "📊 ESTIMATED DEPLOYMENT TIME:"
    echo "   • Setup: 30 minutes"
    echo "   • Database migrations: 5 minutes"
    echo "   • Deploy: 15 minutes"
    echo "   • Testing: 30 minutes"
    echo "   • Total: ~80 minutes"
    echo ""
    echo "🎯 DEPLOYMENT SUCCESS CRITERIA:"
    echo "   ☐ Backend API responds to requests"
    echo "   ☐ Frontend loads without errors"
    echo "   ☐ Database migrations applied"
    echo "   ☐ Test users can login"
    echo "   ☐ Payment simulation works"
    echo ""

    exit 0
else
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}❌ NOT READY FOR DEPLOYMENT${NC}"
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "❌ $CHECKS_FAILED critical issues must be fixed:"
    echo ""
    echo "📋 ISSUES TO FIX:"
    echo "   1. Review errors above"
    echo "   2. Fix each issue"
    echo "   3. Re-run this script"
    echo ""

    exit 1
fi
