#!/bin/bash

# ============================================================================
# VERIFY-ENVIRONMENT.sh - Environment Variable Verification Script
# ============================================================================
# This script checks that all required environment variables are configured
# correctly for deployment. It validates format and provides setup instructions.
#
# Usage: ./scripts/verify-environment.sh
# Time: ~5 minutes
# ============================================================================

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Counters
CRITICAL_MISSING=0
OPTIONAL_MISSING=0
VALID=0
INVALID=0

# ============================================================================
# Helper Functions
# ============================================================================

log_section() {
    echo ""
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}▶ $1${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

check_var() {
    local var_name=$1
    local var_value=${!var_name:-}
    local is_critical=$2
    local description=$3
    local expected_format=$4

    if [ -z "$var_value" ]; then
        if [ "$is_critical" = "true" ]; then
            echo -e "${RED}❌ MISSING (CRITICAL): $var_name${NC}"
            echo "   Description: $description"
            ((CRITICAL_MISSING++))
        else
            echo -e "${YELLOW}⚠️  MISSING (optional): $var_name${NC}"
            echo "   Description: $description"
            ((OPTIONAL_MISSING++))
        fi
        return 1
    fi

    # Validate format if provided
    if [ -n "$expected_format" ]; then
        if [[ $var_value =~ $expected_format ]]; then
            echo -e "${GREEN}✅ VALID: $var_name${NC}"
            ((VALID++))
            return 0
        else
            echo -e "${RED}❌ INVALID FORMAT: $var_name${NC}"
            echo "   Got: ${var_value:0:50}..."
            echo "   Expected format: $expected_format"
            ((INVALID++))
            return 1
        fi
    else
        echo -e "${GREEN}✅ SET: $var_name${NC}"
        ((VALID++))
        return 0
    fi
}

# ============================================================================
# Load Environment Files
# ============================================================================

load_env_file() {
    local env_file=$1
    if [ -f "$env_file" ]; then
        # Source the .env file but only export non-empty variables
        set -a
        source "$env_file"
        set +a
    fi
}

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║     Hearth ENVIRONMENT VERIFICATION                         ║"
echo "║     Checking all required env variables                     ║"
echo "║     Time: ~5 minutes                                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Try to load environment files
log_section "LOADING ENVIRONMENT FILES"

if [ -f "$PROJECT_ROOT/.env.local" ]; then
    echo "✓ Loading .env.local (frontend)"
    load_env_file "$PROJECT_ROOT/.env.local"
else
    echo "⚠ .env.local not found (frontend)"
fi

if [ -f "$PROJECT_ROOT/bnb-backend/.env" ]; then
    echo "✓ Loading bnb-backend/.env"
    load_env_file "$PROJECT_ROOT/bnb-backend/.env"
else
    echo "⚠ bnb-backend/.env not found"
fi

if [ -f "$PROJECT_ROOT/bnb-mobile/.env" ]; then
    echo "✓ Loading bnb-mobile/.env"
    load_env_file "$PROJECT_ROOT/bnb-mobile/.env"
else
    echo "⚠ bnb-mobile/.env not found"
fi

# ============================================================================
# SECTION 1: Supabase Configuration (CRITICAL)
# ============================================================================

log_section "SUPABASE CONFIGURATION (CRITICAL)"

check_var "SUPABASE_URL" "true" "Your Supabase project URL" "^https://.*\.supabase\.co$" || true
check_var "SUPABASE_ANON_KEY" "true" "Supabase public anonymous key" "^[a-zA-Z0-9_-]{40,}$" || true
check_var "SUPABASE_SERVICE_ROLE_KEY" "true" "Supabase service role key (backend only)" "^[a-zA-Z0-9_-]{40,}$" || true

# ============================================================================
# SECTION 2: Database Configuration (CRITICAL)
# ============================================================================

log_section "DATABASE CONFIGURATION (CRITICAL)"

check_var "DATABASE_URL" "true" "PostgreSQL connection string" "^postgresql://.*@.*\.supabase\.co:5432/postgres$" || true

# ============================================================================
# SECTION 3: JWT & Authentication (CRITICAL)
# ============================================================================

log_section "JWT & AUTHENTICATION (CRITICAL)"

check_var "JWT_SECRET" "true" "JWT signing secret (min 32 chars)" "^.{32,}$" || true

# ============================================================================
# SECTION 4: Node.js & Runtime (CRITICAL)
# ============================================================================

log_section "RUNTIME CONFIGURATION"

check_var "NODE_ENV" "true" "Node environment" "^(development|staging|production)$" || true
check_var "PORT" "false" "Server port" "^[0-9]{4,5}$" || true

# ============================================================================
# SECTION 5: M-Pesa Payment (CRITICAL for payments)
# ============================================================================

log_section "M-PESA PAYMENT CONFIGURATION"

check_var "MPESA_CONSUMER_KEY" "true" "Safaricom M-Pesa consumer key" "^[a-zA-Z0-9]{50,}$" || true
check_var "MPESA_CONSUMER_SECRET" "true" "Safaricom M-Pesa consumer secret" "^[a-zA-Z0-9]{50,}$" || true
check_var "MPESA_PASSKEY" "true" "M-Pesa business passkey" "^[a-zA-Z0-9]{40,}$" || true
check_var "MPESA_SHORTCODE" "true" "Safaricom business shortcode (6 digits)" "^[0-9]{6}$" || true

# ============================================================================
# SECTION 6: Cloudinary (CRITICAL for images)
# ============================================================================

log_section "CLOUDINARY CONFIGURATION (CRITICAL)"

check_var "CLOUDINARY_CLOUD_NAME" "true" "Your Cloudinary cloud name" "^[a-z0-9_-]{3,}$" || true
check_var "CLOUDINARY_API_KEY" "true" "Cloudinary API key" "^[0-9]{10,}$" || true
check_var "CLOUDINARY_API_SECRET" "true" "Cloudinary API secret" "^[a-zA-Z0-9]{30,}$" || true

# Frontend public key
check_var "NEXT_PUBLIC_CLOUDINARY_CLOUD" "false" "Public Cloudinary cloud name (frontend)" "^[a-z0-9_-]{3,}$" || true

# ============================================================================
# SECTION 7: Google Maps (Optional but recommended)
# ============================================================================

log_section "GOOGLE MAPS CONFIGURATION (Optional)"

check_var "NEXT_PUBLIC_GOOGLE_MAPS_API_KEY" "false" "Google Maps API key" "^AIza[0-9A-Za-z_-]{35}$" || true

# ============================================================================
# SECTION 8: Email & SMS (Optional but recommended)
# ============================================================================

log_section "EMAIL & MESSAGING CONFIGURATION (Optional)"

echo "📧 Email (SendGrid or SMTP):"
check_var "SENDGRID_API_KEY" "false" "SendGrid API key" "^SG\.[a-zA-Z0-9_-]{68}$" || true
check_var "SMTP_HOST" "false" "SMTP server host" ".*" || true
check_var "SMTP_PORT" "false" "SMTP port" "^[0-9]{3,4}$" || true
check_var "SMTP_USER" "false" "SMTP username" ".*" || true

echo ""
echo "📱 SMS (Africa's Talking or Twilio):"
check_var "AFRICASTALKING_USERNAME" "false" "Africa's Talking username" ".*" || true
check_var "AFRICASTALKING_API_KEY" "false" "Africa's Talking API key" "^[a-f0-9]{40}$" || true

# ============================================================================
# SECTION 9: Monitoring & Analytics (Optional)
# ============================================================================

log_section "MONITORING & ANALYTICS (Optional)"

check_var "SENTRY_DSN" "false" "Sentry error tracking DSN" "^https://.*@.*\.ingest\.sentry\.io/[0-9]+$" || true
check_var "NEXT_PUBLIC_GA_MEASUREMENT_ID" "false" "Google Analytics measurement ID" "^G-[A-Z0-9]{10}$" || true

# ============================================================================
# SECTION 10: API Configuration (Backend)
# ============================================================================

log_section "API CONFIGURATION"

check_var "API_BASE_URL" "false" "Backend API base URL" "^https?://.*" || true
check_var "FRONTEND_URL" "false" "Frontend base URL" "^https?://.*" || true

# ============================================================================
# Test Connections
# ============================================================================

log_section "TESTING CONNECTIONS"

if [ -n "$SUPABASE_URL" ] && [ -n "$SUPABASE_ANON_KEY" ]; then
    echo "Testing Supabase connection..."
    if curl -s -X GET "$SUPABASE_URL/rest/v1/" \
        -H "apikey: $SUPABASE_ANON_KEY" \
        -H "Content-Type: application/json" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Supabase connection successful${NC}"
    else
        echo -e "${RED}❌ Supabase connection failed${NC}"
        echo "   Check your SUPABASE_URL and SUPABASE_ANON_KEY"
    fi
fi

# ============================================================================
# Summary
# ============================================================================

log_section "ENVIRONMENT VERIFICATION SUMMARY"

echo ""
echo "Status:"
echo -e "  ${GREEN}✅ Valid: $VALID${NC}"
echo -e "  ${YELLOW}⚠️  Optional Missing: $OPTIONAL_MISSING${NC}"
echo -e "  ${RED}❌ Critical Missing: $CRITICAL_MISSING${NC}"
echo -e "  ${RED}❌ Invalid: $INVALID${NC}"

echo ""

if [ $CRITICAL_MISSING -eq 0 ] && [ $INVALID -eq 0 ]; then
    echo -e "${GREEN}🎉 ENVIRONMENT VERIFICATION PASSED!${NC}"
    echo ""
    echo "All critical variables are configured correctly."
    echo ""
    echo "Next steps:"
    echo "  1. Review optional variables (⚠️)"
    echo "  2. Run: ./scripts/verify-database.sh"
    echo "  3. Run: ./scripts/pre-deployment-checklist.sh"
    exit 0
else
    echo -e "${RED}❌ ENVIRONMENT VERIFICATION FAILED${NC}"
    echo ""
    echo "Issues found:"
    echo "  • $CRITICAL_MISSING critical variables missing"
    echo "  • $INVALID variables with invalid format"
    echo ""
    echo "📋 To fix:"
    echo "  1. Copy .env.example files to .env"
    echo "  2. Fill in all ❌ marked variables above"
    echo "  3. Validate format matches expectations"
    echo "  4. Re-run this script"
    echo ""
    echo "💡 See ENVIRONMENT_SETUP.md for detailed instructions"
    exit 1
fi
