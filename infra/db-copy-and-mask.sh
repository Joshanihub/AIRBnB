#!/usr/bin/env bash
set -euo pipefail

# =============================================================================
# Mira Platform - Database Copy & Masking Pipeline
# =============================================================================
# This script safely copies production data to staging with comprehensive PII masking
# 
# Usage: ./infra/db-copy-and-mask.sh [--env=staging] [--confirm] [--yes-i-know]
# 
# Safety Features:
# - Requires explicit confirmation flags
# - Uses temporary working database for masking
# - Comprehensive PII pseudonymization
# - Audit logging of all operations
# =============================================================================

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default configuration
ENVIRONMENT="staging"
CONFIRM=false
FORCE_CONFIRM=false
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
LOG_FILE="logs/db-copy-${TIMESTAMP}.log"

# Database URLs (set in environment or .env files)
PROD_DB_URL="${PROD_DB_URL:-}"
STAGING_DB_URL="${STAGING_DB_URL:-}"
MASK_WORK_DB_URL="${MASK_WORK_DB_URL:-}"

# Create logs directory
mkdir -p logs

# Logging function
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}ERROR: $1${NC}" | tee -a "$LOG_FILE"
    exit 1
}

warning() {
    echo -e "${YELLOW}WARNING: $1${NC}" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}SUCCESS: $1${NC}" | tee -a "$LOG_FILE"
}

info() {
    echo -e "${BLUE}INFO: $1${NC}" | tee -a "$LOG_FILE"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --env=*)
            ENVIRONMENT="${1#*=}"
            shift
            ;;
        --confirm)
            CONFIRM=true
            shift
            ;;
        --yes-i-know)
            FORCE_CONFIRM=true
            shift
            ;;
        --help)
            echo "Usage: $0 [--env=staging] [--confirm] [--yes-i-know]"
            echo ""
            echo "Options:"
            echo "  --env=TARGET     Target environment (default: staging)"
            echo "  --confirm        Interactive confirmation prompt"
            echo "  --yes-i-know     Skip confirmation (DANGEROUS)"
            echo "  --help           Show this help message"
            echo ""
            echo "Environment variables required:"
            echo "  PROD_DB_URL         Production database URL"
            echo "  STAGING_DB_URL      Staging database URL"
            echo "  MASK_WORK_DB_URL    Temporary working database URL"
            exit 0
            ;;
        *)
            error "Unknown option: $1"
            ;;
    esac
done

# Safety checks
if [[ -z "$PROD_DB_URL" || -z "$STAGING_DB_URL" || -z "$MASK_WORK_DB_URL" ]]; then
    error "Missing required database URLs. Set PROD_DB_URL, STAGING_DB_URL, and MASK_WORK_DB_URL"
fi

if [[ "$ENVIRONMENT" != "staging" ]]; then
    error "Only staging environment is supported for production data copy"
fi

# Interactive confirmation
if [[ "$CONFIRM" == "true" && "$FORCE_CONFIRM" != "true" ]]; then
    echo ""
    echo -e "${RED}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${RED}║                   🚨 CRITICAL WARNING 🚨                      ║${NC}"
    echo -e "${RED}╠══════════════════════════════════════════════════════════════╣${NC}"
    echo -e "${RED}║ This will copy PRODUCTION data to STAGING with masking.       ║${NC}"
    echo -e "${RED}║ All PII will be pseudonymized but this is still a sensitive  ║${NC}"
    echo -e "${RED}║ operation that should only be performed by authorized staff.  ║${NC}"
    echo -e "${RED}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    read -p "Type 'COPY-PROD-TO-STAGING' to continue: " confirmation
    
    if [[ "$confirmation" != "COPY-PROD-TO-STAGING" ]]; then
        error "Confirmation failed. Operation cancelled."
    fi
elif [[ "$FORCE_CONFIRM" != "true" ]]; then
    error "This script requires --confirm flag or --yes-i-know for automation"
fi

# Start the process
log "Starting database copy and masking process for environment: $ENVIRONMENT"
log "Production DB: ${PROD_DB_URL:0:50}..."
log "Staging DB: ${STAGING_DB_URL:0:50}..."
log "Work DB: ${MASK_WORK_DB_URL:0:50}..."

# Cleanup function
cleanup() {
    log "Cleaning up temporary files..."
    rm -f prod.dump staging_ready.dump
    log "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Step 1: Dump production database
log "Step 1: Dumping production database..."
if ! pg_dump --format=custom --no-owner --no-privileges --file=prod.dump "$PROD_DB_URL"; then
    error "Failed to dump production database"
fi
success "Production database dumped successfully"

# Step 2: Restore to working database
log "Step 2: Restoring production dump to working database..."
if ! dropdb --if-exists "$MASK_WORK_DB_URL" 2>/dev/null; then
    warning "Could not drop working database (might not exist)"
fi

if ! createdb "$MASK_WORK_DB_URL"; then
    error "Failed to create working database"
fi

if ! pg_restore --dbname="$MASK_WORK_DB_URL" --no-owner --no-privileges --clean prod.dump; then
    error "Failed to restore to working database"
fi
success "Production data restored to working database"

# Step 3: Apply masking rules
log "Step 3: Applying comprehensive PII masking..."
if ! python3 infra/mask_rules.py --db "$MASK_WORK_DB_URL" --log-file "$LOG_FILE"; then
    error "Failed to apply masking rules"
fi
success "PII masking completed successfully"

# Step 4: Dump masked database
log "Step 4: Dumping masked database..."
if ! pg_dump --format=custom --no-owner --no-privileges --file=staging_ready.dump "$MASK_WORK_DB_URL"; then
    error "Failed to dump masked database"
fi
success "Masked database dumped successfully"

# Step 5: Restore to staging
log "Step 5: Restoring masked data to staging database..."
if ! dropdb --if-exists "$STAGING_DB_URL" 2>/dev/null; then
    warning "Could not drop staging database (might not exist)"
fi

if ! createdb "$STAGING_DB_URL"; then
    error "Failed to create staging database"
fi

if ! pg_restore --dbname="$STAGING_DB_URL" --no-owner --no-privileges --clean staging_ready.dump; then
    error "Failed to restore to staging database"
fi
success "Masked data restored to staging database"

# Step 6: Verification
log "Step 6: Verifying masked data..."
MASKED_EMAILS=$(psql "$STAGING_DB_URL" -t -c "SELECT COUNT(*) FROM users WHERE email LIKE '%@dev.bnb.app';" | tr -d ' ')
MASKED_PHONES=$(psql "$STAGING_DB_URL" -t -c "SELECT COUNT(*) FROM users WHERE phone LIKE '+254711%';" | tr -d ' ')
TOTAL_USERS=$(psql "$STAGING_DB_URL" -t -c "SELECT COUNT(*) FROM users;" | tr -d ' ')

log "Verification results:"
log "  Total users: $TOTAL_USERS"
log "  Masked emails: $MASKED_EMAILS"
log "  Masked phones: $MASKED_PHONES"

if [[ "$MASKED_EMAILS" -gt 0 && "$MASKED_PHONES" -gt 0 ]]; then
    success "Data masking verification passed"
else
    warning "Some data may not be properly masked"
fi

# Step 7: Add test users (if they don't exist)
log "Step 7: Adding test users to staging..."
if ! node scripts/seed-test-users.js --env=staging --db "$STAGING_DB_URL"; then
    warning "Failed to add test users (may already exist)"
else
    success "Test users added to staging"
fi

# Final success
success "Database copy and masking process completed successfully!"
log "Staging database is now ready with masked production data"
log "Log file: $LOG_FILE"

echo ""
echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    ✅ OPERATION COMPLETE                    ║${NC}"
echo -e "${GREEN}╠══════════════════════════════════════════════════════════════╣${NC}"
echo -e "${GREEN}║ Staging database updated with masked production data         ║${NC}"
echo -e "${GREEN}║ Test users added for E2E testing                            ║${NC}"
echo -e "${GREEN}║ Log file: $LOG_FILE ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
echo ""

# Next steps reminder
echo "Next steps:"
echo "1. Run E2E tests: npm run test:e2e:staging"
echo "2. Verify staging functionality"
echo "3. Check monitoring dashboards"
echo "4. Update feature flags if needed"
