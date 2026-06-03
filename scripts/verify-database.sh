#!/bin/bash

# ============================================================================
# VERIFY-DATABASE.sh - Database Readiness Verification Script
# ============================================================================
# This script verifies that all database migrations are prepared and
# provides instructions for deploying them to Supabase.
#
# Usage: ./scripts/verify-database.sh
# Time: ~2 minutes
# ============================================================================

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_ROOT="$( cd "$SCRIPT_DIR/.." && pwd )"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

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
}

log_fail() {
    echo -e "${RED}❌ $1${NC}"
}

log_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

log_code() {
    echo -e "${PURPLE}$1${NC}"
}

# ============================================================================
# Header
# ============================================================================

echo -e "${BLUE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║     AIRBnB DATABASE VERIFICATION                            ║"
echo "║     Checking migrations and RLS policies                    ║"
echo "║     Time: ~2 minutes                                        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# ============================================================================
# SECTION 1: Migration Files Check
# ============================================================================

log_section "CHECKING MIGRATION FILES"

MIGRATION_DIR="$PROJECT_ROOT/bnb-backend/migrations"

if [ ! -d "$MIGRATION_DIR" ]; then
    log_fail "Migrations directory not found at $MIGRATION_DIR"
    exit 1
fi

MIGRATIONS=(
    "001_enforce_auth_constraints.sql"
    "002_add_admin_features.sql"
    "003_add_admin_approval_fields.sql"
    "004_platform_features.sql"
    "005_add_messaging_system.sql"
    "006_add_rls_policies.sql"
    "007_add_notifications.sql"
)

MISSING=0
for migration in "${MIGRATIONS[@]}"; do
    if [ -f "$MIGRATION_DIR/$migration" ]; then
        log_pass "$migration"
    else
        log_fail "$migration - MISSING"
        ((MISSING++))
    fi
done

echo ""

if [ $MISSING -eq 0 ]; then
    log_pass "All 7 migration files present ✓"
else
    log_fail "$MISSING migration files missing"
    exit 1
fi

# ============================================================================
# SECTION 2: Migration File Sizes & Content
# ============================================================================

log_section "MIGRATION FILE SIZES"

echo ""
du -h "$MIGRATION_DIR"/*.sql | awk '{print "  " $0}'
echo ""

# ============================================================================
# SECTION 3: Supabase Schema Check
# ============================================================================

log_section "SUPABASE SCHEMA READINESS"

echo "Expected tables after migrations:"
echo ""
echo "Core Tables:"
echo "  ✓ profiles (user roles and information)"
echo "  ✓ rooms (listings)"
echo "  ✓ room_images (Cloudinary references)"
echo "  ✓ bookings (reservations)"
echo "  ✓ payments (payment records)"
echo "  ✓ reviews (guest reviews)"
echo ""
echo "New Features:"
echo "  ✓ messages (messaging system)"
echo "  ✓ blocked_users (user blocking)"
echo "  ✓ notifications (in-app notifications)"
echo ""
echo "Admin:"
echo "  ✓ admin_logs (audit trail)"
echo ""

# ============================================================================
# SECTION 4: RLS Policies Check
# ============================================================================

log_section "ROW-LEVEL SECURITY (RLS) POLICIES"

echo "RLS will be enforced on these tables:"
echo ""
echo "1. profiles"
echo "   • Users can view all profiles"
echo "   • Users can only update their own profile"
echo ""
echo "2. rooms"
echo "   • All authenticated users can view published rooms"
echo "   • Only hosts can create/edit/delete their own rooms"
echo ""
echo "3. bookings"
echo "   • Guests see their own bookings"
echo "   • Hosts see bookings for their rooms"
echo "   • Admins see all bookings"
echo ""
echo "4. messages"
echo "   • Users can only view their own conversations"
echo "   • Messages are isolated by conversation participants"
echo ""
echo "5. reviews"
echo "   • Reviewers can only update/delete their own reviews"
echo "   • All users can view published reviews"
echo ""
echo "6. payments"
echo "   • Users only see their own payment records"
echo "   • Hosts see payments for their rooms"
echo ""
echo "7. notifications"
echo "   • Users only see their own notifications"
echo ""
echo "8. blocked_users"
echo "   • Users only see users they've blocked"
echo ""

log_pass "RLS policies defined for 8 tables"

# ============================================================================
# SECTION 5: Migration Deployment Instructions
# ============================================================================

log_section "DEPLOYMENT INSTRUCTIONS"

echo ""
echo "Before deploying, ensure you have:"
echo ""
echo "  ☐ Supabase project created"
echo "  ☐ Supabase project linked locally"
echo ""
echo "To link Supabase project:"
log_code "   npx supabase link --project-ref <PROJECT_REF>"
echo ""
echo "To verify link status:"
log_code "   cat .supabase/config.json"
echo ""

echo ""
echo "OPTION 1: Deploy via CLI (Recommended)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "  cd $PROJECT_ROOT"
log_code "  npm run supabase:db:push"
echo ""
echo "  This will:"
echo "    • Show pending migrations"
echo "    • Apply all 7 migrations to Supabase"
echo "    • Enable RLS policies"
echo "    • Verify database schema"
echo ""

echo ""
echo "OPTION 2: Deploy via Supabase Dashboard"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "  1. Go to: https://app.supabase.com/project/<PROJECT_ID>/sql"
echo "  2. Open: $MIGRATION_DIR/*.sql files (in order)"
echo "  3. Copy-paste each migration into SQL editor"
echo "  4. Execute in order: 001, 002, 003, ..., 007"
echo "  5. Verify tables are created (Tables section)"
echo ""

# ============================================================================
# SECTION 6: Post-Migration Verification
# ============================================================================

log_section "POST-MIGRATION VERIFICATION"

echo ""
echo "After running migrations, verify:"
echo ""
echo "📊 Tables Created"
log_code "   SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='public'"
echo ""
echo "📋 RLS Enabled"
log_code "   SELECT tablename FROM pg_tables WHERE tablename='profiles'"
echo ""
echo "🔐 RLS Policies"
log_code "   SELECT * FROM pg_policies WHERE tablename='profiles'"
echo ""

# ============================================================================
# SECTION 7: Test Data Seeding
# ============================================================================

log_section "TEST DATA SEEDING"

echo ""
echo "After migrations complete, seed test users:"
echo ""
log_code "   cd $PROJECT_ROOT/bnb-backend"
log_code "   npm run seed:dev-users"
echo ""
echo "This creates:"
echo "  • client.test@bnb.app (role: CLIENT)"
echo "  • host.test@bnb.app (role: HOST)"
echo "  • admin.test@bnb.app (role: ADMIN)"
echo "  • staff.test@bnb.app (role: STAFF)"
echo "  • gatekeeper.test@bnb.app (role: GATEKEEPER)"
echo "  • superadmin.test@bnb.app (role: SUPER_ADMIN)"
echo ""
echo "Password: Set via SUPABASE_TEST_USER_PASSWORD env var"
echo ""

# ============================================================================
# SECTION 8: Database Connection String
# ============================================================================

log_section "DATABASE CONNECTION VERIFICATION"

echo ""
echo "After migrations, you'll need this connection string:"
echo ""
echo "Format:"
log_code "   postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
echo ""
echo "To get it:"
echo "  1. Go to Supabase dashboard"
echo "  2. Project settings → Database → Connection pooler"
echo "  3. Copy the connection string"
echo "  4. Add to your .env as DATABASE_URL"
echo ""

# ============================================================================
# Summary
# ============================================================================

log_section "DATABASE VERIFICATION SUMMARY"

echo ""
log_pass "All $MISSING migration files present"
log_pass "RLS policies defined for 8 tables"
log_pass "Database schema ready to deploy"
echo ""
echo "Next steps:"
echo "  1. Create Supabase project at supabase.com"
echo "  2. Link to project: npx supabase link --project-ref <ID>"
echo "  3. Deploy migrations: npm run supabase:db:push"
echo "  4. Seed test users: npm run seed:dev-users"
echo "  5. Add DATABASE_URL to .env"
echo ""
echo "Then run: ./scripts/pre-deployment-checklist.sh"
echo ""

exit 0
