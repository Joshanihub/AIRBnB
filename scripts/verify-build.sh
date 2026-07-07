#!/bin/bash

# ============================================================================
# VERIFY-BUILD.sh - Comprehensive Build Verification Script
# ============================================================================
# This script verifies that all components of the Hearth stack compile
# successfully with no TypeScript errors or lint issues.
#
# Usage: ./scripts/verify-build.sh
# Time: ~3-5 minutes
# ============================================================================

set -e  # Exit on first error

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
PASSED=0
FAILED=0
WARNINGS=0

# ============================================================================
# Helper Functions
# ============================================================================

log_section() {
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}▶ $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

log_pass() {
    echo -e "${GREEN}✅ $1${NC}"
    ((PASSED++))
}

log_fail() {
    echo -e "${RED}❌ $1${NC}"
    ((FAILED++))
}

log_warn() {
    echo -e "${YELLOW}⚠️  $1${NC}"
    ((WARNINGS++))
}

log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# ============================================================================
# SECTION 1: Frontend (Next.js)
# ============================================================================

check_frontend() {
    log_section "CHECKING FRONTEND (Next.js)"

    cd "$PROJECT_ROOT"

    if [ ! -f "package.json" ]; then
        log_fail "Frontend package.json not found"
        return 1
    fi

    log_info "Checking dependencies..."
    if [ ! -d "node_modules" ]; then
        log_warn "Dependencies not installed. Run: npm install"
        echo "Installing dependencies..."
        npm install --legacy-peer-deps
    fi
    log_pass "Dependencies present"

    log_info "Running TypeScript type check..."
    if npm run type-check 2>&1; then
        log_pass "TypeScript type checking passed"
    else
        log_fail "TypeScript type checking failed"
        return 1
    fi

    log_info "Running ESLint..."
    if npm run lint 2>&1 | grep -q "error"; then
        log_fail "ESLint found errors"
        npm run lint
        return 1
    else
        log_pass "ESLint passed"
    fi

    log_info "Building frontend..."
    if npm run build 2>&1; then
        log_pass "Frontend build successful"
    else
        log_fail "Frontend build failed"
        return 1
    fi
}

# ============================================================================
# SECTION 2: Backend (Express.js + TypeScript)
# ============================================================================

check_backend() {
    log_section "CHECKING BACKEND (Express.js)"

    cd "$PROJECT_ROOT/bnb-backend"

    if [ ! -f "package.json" ]; then
        log_fail "Backend package.json not found at bnb-backend/"
        return 1
    fi

    log_info "Checking dependencies..."
    if [ ! -d "node_modules" ]; then
        log_warn "Dependencies not installed. Run: cd bnb-backend && npm install"
        echo "Installing dependencies..."
        npm install
    fi
    log_pass "Dependencies present"

    log_info "Running TypeScript compilation..."
    if npm run build 2>&1; then
        log_pass "Backend TypeScript compilation passed"
    else
        log_fail "Backend TypeScript compilation failed"
        return 1
    fi

    log_info "Running ESLint..."
    if npm run lint 2>&1 | grep -q "error"; then
        log_fail "Backend ESLint found errors"
        npm run lint
        return 1
    else
        log_pass "Backend ESLint passed"
    fi

    log_info "Verifying dist/ folder..."
    if [ -d "dist" ]; then
        log_pass "Compiled backend present (dist/)"
    else
        log_fail "Backend compiled output not found (dist/)"
        return 1
    fi
}

# ============================================================================
# SECTION 3: Mobile (React Native + Expo)
# ============================================================================

check_mobile() {
    log_section "CHECKING MOBILE (React Native + Expo)"

    cd "$PROJECT_ROOT/bnb-mobile"

    if [ ! -f "package.json" ]; then
        log_fail "Mobile package.json not found at bnb-mobile/"
        return 1
    fi

    log_info "Checking dependencies..."
    if [ ! -d "node_modules" ]; then
        log_warn "Dependencies not installed. Run: cd bnb-mobile && npm install"
        echo "Installing dependencies..."
        npm install
    fi
    log_pass "Dependencies present"

    log_info "Running TypeScript type check..."
    if npm run type-check 2>&1; then
        log_pass "Mobile TypeScript type checking passed"
    else
        log_warn "Mobile TypeScript type checking had issues"
    fi

    log_info "Running ESLint..."
    if npm run lint 2>&1 | grep -q "error"; then
        log_warn "Mobile ESLint found issues (not blocking)"
        npm run lint || true
    else
        log_pass "Mobile ESLint passed"
    fi
}

# ============================================================================
# SECTION 4: Database Migrations Check
# ============================================================================

check_migrations() {
    log_section "CHECKING DATABASE MIGRATIONS"

    MIGRATION_DIR="$PROJECT_ROOT/bnb-backend/migrations"

    if [ ! -d "$MIGRATION_DIR" ]; then
        log_fail "Migrations directory not found"
        return 1
    fi

    MIGRATION_COUNT=$(find "$MIGRATION_DIR" -name "*.sql" | wc -l)

    if [ "$MIGRATION_COUNT" -gt 0 ]; then
        log_pass "Found $MIGRATION_COUNT migration files"

        log_info "Migration files:"
        find "$MIGRATION_DIR" -name "*.sql" | sort | while read -r file; do
            echo "  • $(basename "$file")"
        done
    else
        log_fail "No migration files found in $MIGRATION_DIR"
        return 1
    fi
}

# ============================================================================
# SECTION 5: Summary & Recommendations
# ============================================================================

print_summary() {
    log_section "BUILD VERIFICATION SUMMARY"

    echo ""
    echo -e "Results:"
    echo -e "  ${GREEN}✅ Passed: $PASSED${NC}"
    echo -e "  ${RED}❌ Failed: $FAILED${NC}"
    echo -e "  ${YELLOW}⚠️  Warnings: $WARNINGS${NC}"

    echo ""

    if [ $FAILED -eq 0 ]; then
        echo -e "${GREEN}🎉 BUILD VERIFICATION SUCCESSFUL!${NC}"
        echo ""
        echo "Your code is ready for:"
        echo "  ✓ Deployment to production"
        echo "  ✓ Running integration tests"
        echo "  ✓ Creating Docker images"
        echo ""
        echo "Next steps:"
        echo "  1. Run: ./scripts/verify-environment.sh"
        echo "  2. Run: ./scripts/verify-database.sh"
        echo "  3. Run: ./scripts/pre-deployment-checklist.sh"
        return 0
    else
        echo -e "${RED}❌ BUILD VERIFICATION FAILED${NC}"
        echo ""
        echo "Issues found: $FAILED"
        echo ""
        echo "Next steps:"
        echo "  1. Fix the errors shown above"
        echo "  2. Run: npm run lint:fix  (may auto-fix some issues)"
        echo "  3. Re-run this script"
        return 1
    fi
}

# ============================================================================
# MAIN EXECUTION
# ============================================================================

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║     Hearth BUILD VERIFICATION SCRIPT                       ║"
echo "║     Checking all 3 stacks compile successfully             ║"
echo "║     Time: ~3-5 minutes                                     ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Run all checks
check_frontend || true
check_backend || true
check_mobile || true
check_migrations || true

# Print summary
print_summary
EXIT_CODE=$?

cd "$PROJECT_ROOT"
exit $EXIT_CODE
