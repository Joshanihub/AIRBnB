# Phase 0: Protected Files Register

**Date**: 2026-11-10  
**Purpose**: Files and directories that MUST NOT be modified, moved, or deleted  
**Protocol**: Phase 0 is READ-ONLY - these files are the working Hearth platform

---

## PROTECTION PHILOSOPHY

Files are protected when they are:

1. ✅ Working source code (frontend, backend, mobile)
2. ✅ Critical infrastructure (CI/CD, deployment configs)
3. ✅ Active test suites
4. ✅ Database schema and migrations
5. ✅ Build system configuration
6. ✅ Agent configuration (tool-specific)
7. ✅ Recent audit documentation
8. ✅ Active implementation tracking

**Cardinal Rule**: Phase 0 is inventory only. NO modifications to protected files.

---

## SUMMARY

| Category | File Count | Protection Level | Rationale |
|----------|------------|------------------|-----------|
| Source Code | 900+ | 🔴 CRITICAL | Working application |
| Configuration | 50+ | 🔴 CRITICAL | Build/deploy infrastructure |
| CI/CD | 5 | 🔴 CRITICAL | Continuous integration |
| Tests | 100+ | 🔴 CRITICAL | Quality assurance |
| Database | 20+ | 🔴 CRITICAL | Schema & migrations |
| Agent Config | 85 | 🟡 IMPORTANT | Kiro & Prisma skills |
| Audit Docs | 11 | 🟡 IMPORTANT | Recent forensic audit |
| Implementation Tracking | 16 | 🟡 IMPORTANT | Active project docs |

---

## 1. SOURCE CODE (ABSOLUTE PROTECTION)

### 1.1 Frontend Source Code

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
src/ (547 files)
├── app/ - Next.js App Router pages & API routes
├── components/ - React components
├── hooks/ - Custom React hooks
├── lib/ - Utility libraries, API clients
├── services/ - Business logic services
├── stores/ - Zustand state management
├── types/ - TypeScript type definitions
├── utils/ - Utility functions
└── __tests__/ - Component tests
```

**Evidence**: Working Next.js 16 application with React 19

**Why Protected**:
- 🔴 Working implementation - builds successfully
- 🔴 Tests passing (5/6 tests, 1 pre-existing UI test failure)
- 🔴 Production-ready code
- 🔴 Recently migrated to JWT auth (Nov 5)

**Risk of Modification**: 🔴 **CATASTROPHIC** - Could break working application

---

### 1.2 Backend Source Code

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
bnb-backend/src/ (~200 files)
├── controllers/ - API endpoint controllers
├── services/ - Business logic layer
├── routes/ - Express route definitions
├── middleware/ - Auth, validation, error handling
├── types/ - TypeScript definitions
├── utils/ - Utility functions
└── config/ - Application configuration
```

**Evidence**: Working Express API with JWT auth + Neon PostgreSQL + Prisma

**Why Protected**:
- 🔴 66+ API endpoints implemented
- 🔴 Integration tests passing (14 tests successful)
- 🔴 TypeScript compiles with 0 errors
- 🔴 Recently migrated from Supabase to Neon (Nov 5)

**Risk of Modification**: 🔴 **CATASTROPHIC** - Could break API endpoints

---

### 1.3 Mobile Source Code

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
bnb-mobile/src/ (~150 files)
bnb-mobile/app/ - Expo Router screens
├── components/ - React Native components
├── services/ - API integration, notifications
├── lib/ - Auth, API client
├── hooks/ - Custom hooks
└── utils/ - Utility functions
```

**Evidence**: Working React Native app with Expo

**Why Protected**:
- 🔴 Working mobile implementation
- 🔴 API integration complete
- 🔴 Recently updated for JWT auth (Nov 5)

**Risk of Modification**: 🔴 **CATASTROPHIC** - Could break mobile app

---

## 2. CONFIGURATION FILES (ABSOLUTE PROTECTION)

### 2.1 Core Build Configuration

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

| File | Purpose | Risk if Modified |
|------|---------|------------------|
| `package.json` | NPM dependencies & scripts | 🔴 Build failure |
| `package-lock.json` | Dependency locking | 🔴 Dependency conflicts |
| `tsconfig.json` | TypeScript compilation | 🔴 Build failure |
| `next.config.js` | Next.js configuration | 🔴 App failure |
| `tailwind.config.js` | Styling system | 🔴 UI breaking |
| `postcss.config.js` | CSS processing | 🔴 Style failure |
| `vitest.config.ts` | Test configuration | 🔴 Tests broken |
| `playwright.config.ts` | E2E test config | 🔴 E2E tests broken |
| `eslint.config.js` | Linting rules | 🟡 Lint failures |
| `.eslintrc.color-system.js` | Color system lint | 🟡 CI failures |

**Evidence**: All actively used in build/test processes

---

### 2.2 Backend Configuration

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
bnb-backend/
├── package.json - Backend dependencies
├── package-lock.json - Backend lock file
├── tsconfig.json - Backend TypeScript config
├── prisma.config.ts - Prisma configuration
├── playwright.config.cjs - Backend E2E tests
```

**Evidence**: Active backend build & test configuration

---

### 2.3 Mobile Configuration

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
bnb-mobile/
├── package.json - Mobile dependencies
├── app.json - Expo configuration
├── eas.json - Expo Application Services
├── babel.config.js - Babel transpilation
├── metro.config.js - Metro bundler
├── tsconfig.json - Mobile TypeScript
├── webpack.config.js - Webpack config
```

**Evidence**: Active mobile build configuration

---

### 2.4 Environment Templates

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

| File | Purpose | Risk if Modified |
|------|---------|------------------|
| `.env.example` | Root environment template | 🔴 Setup breaks |
| `.env.local.example` | Local dev template | 🔴 Dev setup breaks |
| `.env.production.template` | Production template | 🔴 Deploy breaks |
| `bnb-backend/.env.example` | Backend env template | 🔴 Backend setup breaks |
| `bnb-mobile/.env.example` | Mobile env template | 🔴 Mobile setup breaks |

**Evidence**: Required for environment setup, documented in guides

**Note**: Actual `.env` files are gitignored (correct) - only templates protected

---

### 2.5 Deployment Configuration

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

| File | Platform | Risk if Modified |
|------|----------|------------------|
| `vercel.json` | Vercel | 🔴 Vercel deploy breaks |
| `railway.toml` | Railway (root) | 🔴 Railway deploy breaks |
| `bnb-backend/railway.toml` | Railway (backend) | 🔴 Backend deploy breaks |
| `render.yaml` | Render | 🔴 Render deploy breaks |
| `Dockerfile` | Docker (root) | 🔴 Container build breaks |
| `bnb-backend/Dockerfile` | Docker (backend) | 🔴 Backend container breaks |
| `docker-compose.yml` | Docker Compose (root) | 🔴 Local dev breaks |
| `bnb-backend/docker-compose.yml` | Docker Compose (backend) | 🔴 Backend local dev breaks |

**Evidence**: Referenced in deployment documentation, CI/CD workflows

---

### 2.6 Git Configuration

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

| File | Purpose | Risk if Modified |
|------|---------|------------------|
| `.gitignore` | Git exclusions | 🔴 Secrets exposed, artifacts tracked |
| `.gitattributes` | Git attributes | 🟡 Line ending issues |
| `bnb-backend/.gitignore` | Backend exclusions | 🔴 Backend secrets exposed |

**Evidence**: Active git configuration

**Exception**: Adding `*.tsbuildinfo` to `.gitignore` is safe and recommended (see DELETION_REGISTER.md)

---

### 2.7 Monitoring & Error Tracking

**Protection Level**: 🟡 **IMPORTANT - MINIMIZE CHANGES**

| File | Purpose | Risk if Modified |
|------|---------|------------------|
| `sentry.client.config.ts` | Client error tracking | 🟡 Monitoring breaks |
| `sentry.edge.config.ts` | Edge error tracking | 🟡 Edge monitoring breaks |
| `sentry.server.config.ts` | Server error tracking | 🟡 Server monitoring breaks |
| `bnb-mobile/sentry.config.js` | Mobile error tracking | 🟡 Mobile monitoring breaks |

**Evidence**: Sentry setup documented in `docs/implementation/SENTRY_COMPLETE_SETUP.md`

---

### 2.8 Performance & Quality

**Protection Level**: 🟡 **IMPORTANT - MINIMIZE CHANGES**

| File | Purpose | Risk if Modified |
|------|---------|------------------|
| `lighthouserc.json` | Lighthouse CI config | 🟡 Performance testing breaks |
| `translation_audit.json` | i18n audit data | 🟡 Translation audit breaks |

---

## 3. CI/CD INFRASTRUCTURE (ABSOLUTE PROTECTION)

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
.github/workflows/ (5 files)
├── ci-cd.yml - Main CI/CD pipeline
├── ci.yml - Basic CI (lint + test)
├── color-contrast-audit.yml - WCAG accessibility tests
├── e2e-staging.yml - E2E tests on staging
└── test.yml - Test runner
```

**Evidence**: Active GitHub Actions workflows

**Why Protected**:
- 🔴 Automated quality gates
- 🔴 Deployment pipelines
- 🔴 WCAG compliance testing
- 🔴 E2E test automation

**Risk of Modification**: 🔴 **HIGH** - CI/CD breaks, no automated testing

**All workflows recently updated for Node 22** (correct version)

---

## 4. DATABASE SCHEMA & MIGRATIONS (ABSOLUTE PROTECTION)

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
bnb-backend/prisma/
├── schema.prisma - Database schema definition
└── migrations/ - Prisma migration files
    ├── 20YYMMDD_migration_1/
    ├── 20YYMMDD_migration_2/
    └── ... (multiple migrations)
```

**Why Protected**:
- 🔴 Production database schema
- 🔴 Migration history (cannot be altered)
- 🔴 Data integrity depends on schema
- 🔴 Backend API relies on Prisma types

**Risk of Modification**: 🔴 **CATASTROPHIC** - Database corruption, data loss, API failure

**Rule**: NEVER modify existing migration files. Only add NEW migrations.

---

## 5. TEST SUITES (ABSOLUTE PROTECTION)

### 5.1 Frontend Tests

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
src/__tests__/ - Component tests
tests/ - E2E tests (2 files)
vitest.config.ts - Test configuration
```

**Evidence**: Tests actively running in CI/CD

**Status**: 
- ✅ 5/6 tests passing
- ⚠️ 1 pre-existing UI test failure (not related to Supabase removal)

---

### 5.2 Backend Tests

**Protection Level**: 🔴 **CRITICAL - DO NOT TOUCH**

```
bnb-backend/tests/ - Integration tests
```

**Evidence**: All backend integration tests passing (14 tests)

**Tests cover**:
- JWT authentication
- User profile endpoints
- Host room management
- Search and bookings
- Admin & Super Admin access control

---

## 6. OPERATIONAL SCRIPTS (HIGH PROTECTION)

**Protection Level**: 🟡 **IMPORTANT - MINIMIZE CHANGES**

```
scripts/ (9 files)
├── cloudinary-onboarding.mjs - Cloudinary setup
├── color-audit.sh - Color contrast testing
├── deploy.sh - Deployment automation
├── pre-deployment-checklist.sh - Pre-deploy validation
├── stack-readiness-check.mjs - Stack verification
├── start-all.ps1 - Start all services
├── verify-build.sh - Build verification
├── verify-database.sh - Database health checks
└── verify-environment.sh - Environment validation
```

**Evidence**: Referenced in documentation, used in deployment processes

**Why Protected**: Operational automation, used in deployment workflows

---

## 7. AGENT CONFIGURATION (TOOL-SPECIFIC PROTECTION)

### 7.1 Kiro Configuration

**Protection Level**: 🟡 **IMPORTANT - TOOL-SPECIFIC**

```
.agents/ (14 files)
├── reports/ - Agent reports (4 files)
├── rules/ - Agent instructions (air.md)
├── workflows/ - Workflow definitions (airwork.md)
├── scripts/ - Agent scripts (1 file)
└── tasks/ - Task artifacts (7 files)
```

**Why Protected**:
- 🟡 Kiro-specific configuration
- 🟡 Historical task records (Supabase removal FEAT workflow)
- 🟡 Agent rules and workflows

**Evidence**: These files are Kiro agent configuration and historical records

**Rule**: Do not consolidate agent config without verifying tool requirements

---

### 7.2 Prisma Skills (Backend)

**Protection Level**: 🟡 **IMPORTANT - TOOL-SPECIFIC**

```
bnb-backend/.agents/skills/ (71 files)
├── prisma-cli/ - Prisma CLI documentation (21 files)
├── prisma-client-api/ - Prisma Client API (10 files)
├── prisma-compute/ - Prisma Compute (7 files)
├── prisma-database-setup/ - Database setup (8 files)
├── prisma-driver-adapter-implementation/ - Driver adapters (1 file)
├── prisma-mongodb-upgrade/ - MongoDB migration (6 files)
├── prisma-postgres-setup/ - PostgreSQL setup (6 files)
├── prisma-postgres/ - Prisma Postgres (5 files)
└── prisma-upgrade-v7/ - Prisma v7 upgrade (8 files)
```

**Why Protected**:
- 🟡 Kiro agent skills for Prisma ORM operations
- 🟡 Backend-specific agent configuration
- 🟡 Tool-specific documentation and references

**Evidence**: Prisma skills enable Kiro to work with database migrations, schema changes, and ORM operations

**Rule**: NEVER consolidate or remove agent skills - they are tool-specific and required

---

## 8. AUDIT DOCUMENTATION (RECENT WORK PROTECTION)

**Protection Level**: 🟡 **IMPORTANT - RECENT ANALYSIS**

```
docs/audit/ (11 files)
├── 00_topology.md - Repository structure analysis
├── 01_rules_register.md - Business rules catalog
├── 02_architecture.md - Architecture deep-dive
├── 03_implementation_matrix.md - Implementation status
├── 04_security_trust_boundaries.md - Security architecture
├── 05_ai_surface.md - AI features audit
├── 06_quality_gates.md - Quality standards
├── 07_repo_hygiene.md - Repository hygiene
├── CRITICAL_FINDINGS.md - P0/P1 issues
├── STATE.md - Current state summary
├── AUDIT_EXECUTIVE_SUMMARY.md - Executive summary
└── AUDIT_RESULTS.md - Detailed results
```

**Date**: Nov 5-7, 2026 (less than 1 week old)

**Why Protected**:
- 🟡 Recent forensic audit (foundation for current Phase 0 work)
- 🟡 Comprehensive analysis (300+ KB total)
- 🟡 Identifies critical findings that inform Phase A
- 🟡 Historical record of Nov 2026 state

**Evidence**: This inventory (Phase 0) is based on this audit

**Rule**: Do not modify audit files - they are historical record of findings

---

## 9. ACTIVE IMPLEMENTATION TRACKING (CURRENT WORK PROTECTION)

**Protection Level**: 🟡 **IMPORTANT - ACTIVE TRACKING**

```
docs/implementation/ (16 files)
├── CREDENTIAL_AUDIT.md - Security audit
├── ENVIRONMENT_SECURITY_FINDINGS.md - Environment security
├── GATE_0_SUMMARY.md - Gate 0 status
├── IMPLEMENTATION_STATUS.md - Current status tracker
├── MIGRATION_PLAN.md - Migration planning
├── OWNER_ACTION_REQUIRED.md - Owner decisions
├── PHASE_0_BASELINE_REPORT.md - Phase 0 baseline
├── PHASE_1B_COMPLETION_REPORT.md - Phase 1B done
├── PHASE_1C_PREPARATION_REPORT.md - Phase 1C prep
├── PHASE_A_APPROVAL_REQUEST.md - Phase A approval
├── PHASE_A_SCOPE.md - Phase A scope
├── QUICK_START_CREDENTIAL_ROTATION.md - Security guide
├── REPOSITORY_HYGIENE_PLAN.md - Cleanup plan
├── SECURITY_REMEDIATION.md - Security fixes
└── SENTRY_COMPLETE_SETUP.md - Sentry setup
```

**Date**: Oct 31 - Nov 10, 2026 (active work)

**Why Protected**:
- 🟡 Active implementation tracking
- 🟡 Owner decision records
- 🟡 Phase A scope and approval
- 🟡 Security and credential audits

**Evidence**: These files track ongoing Phase 0-A work

**Rule**: Do not modify without owner approval - active project documentation

---

## 10. PUBLIC ASSETS (PROTECTION FROM ACCIDENTAL DELETION)

**Protection Level**: 🟢 **MODERATE - AVOID ACCIDENTAL DELETION**

```
public/ (4 files)
├── favicon.png - Site icon
├── placeholder.jpg - Placeholder image
├── manifest.json - PWA manifest
└── sw.js - Service worker
```

**Evidence**: Standard web assets, actively served

**Risk of Deletion**: 🟢 **LOW** - Assets would be missing but not breaking

---

## 11. WHAT IS NOT PROTECTED (SAFE TO MODIFY)

The following are **NOT** protected and may be modified per other registers:

### 11.1 Safe to DELETE (see DELETION_REGISTER.md)
- ❌ `docs/COMBINED_MARKDOWN.md` (empty file)
- ❌ `tsconfig.tsbuildinfo` (build cache)
- ❌ `src/lib/api/client.ts` (orphaned file, zero imports)

### 11.2 Safe to RELOCATE (see RELOCATION_REGISTER.md)
- 📦 Root migration reports (8 files) → docs/implementation/archive/
- 📦 Test scripts (2 files) → scripts/testing/
- 📦 Manual test docs → docs/testing/

### 11.3 Safe to CONSOLIDATE (see CONSOLIDATION_REGISTER.md)
- 🔀 Deployment guides (4 → 1 file)
- 🔀 Summary docs (3 → 1 file)
- 🔀 User type definitions (partial - replace duplicates with imports)

### 11.4 Build Artifacts (Safe to CLEAN)
- ⚠️ `.next/` directory (~420 MB)
- ⚠️ `.next-final/` directory (~1.1 GB)
- ⚠️ `bnb-backend/dist/` directory
- ⚠️ `test-results/` directory

**Evidence**: .gitignore correctly excludes these, safe to clean

---

## 12. PROTECTION ENFORCEMENT

### 12.1 Phase 0 (Current Phase)

**Rule**: **READ-ONLY** - No modifications to ANY files

**Allowed Actions**:
- ✅ Read files
- ✅ Search/grep
- ✅ Git log inspection
- ✅ Create inventory documents

**Forbidden Actions**:
- ❌ Modify source code
- ❌ Delete files
- ❌ Move files
- ❌ Rename files
- ❌ Update configurations
- ❌ Change imports
- ❌ Modify git history

---

### 12.2 Phase H (Repository Cleanup)

**Rule**: Protected files remain protected

**Allowed Actions** (per registers):
- ✅ Delete 3 verified files (DELETION_REGISTER.md)
- ✅ Relocate 10 files (RELOCATION_REGISTER.md)
- ✅ Consolidate documentation (CONSOLIDATION_REGISTER.md)
- ✅ Clean build artifacts

**Still Forbidden**:
- ❌ Modify protected source code
- ❌ Change protected configurations
- ❌ Touch agent skills
- ❌ Modify audit documentation
- ❌ Change database migrations

---

## 13. VERIFICATION CHECKLIST

Before ANY file modification, verify:

- [ ] File is NOT in protected categories (1-9 above)
- [ ] File is explicitly listed in DELETION, RELOCATION, or CONSOLIDATION registers
- [ ] Evidence exists for zero imports/references (if deleting)
- [ ] Owner approval obtained
- [ ] Phase 0 is complete (not during inventory)

---

## 14. OWNER OVERRIDE

Owner may authorize exceptions to protection with explicit approval:

**Required Information**:
1. Which protected file needs modification
2. Why modification is necessary
3. What the change will accomplish
4. Risk assessment
5. Rollback plan

**Process**:
1. Owner reviews protection rationale
2. Owner approves or denies with reasoning
3. If approved, modification documented
4. Change committed with owner approval reference

---

## 15. PROTECTION SUMMARY

### By Category

| Category | Files | Protection | Modification Risk |
|----------|-------|------------|-------------------|
| Source Code | 900+ | 🔴 CRITICAL | CATASTROPHIC |
| Configuration | 50+ | 🔴 CRITICAL | HIGH |
| CI/CD | 5 | 🔴 CRITICAL | HIGH |
| Database | 20+ | 🔴 CRITICAL | CATASTROPHIC |
| Tests | 100+ | 🔴 CRITICAL | HIGH |
| Scripts | 9 | 🟡 IMPORTANT | MODERATE |
| Agent Config | 85 | 🟡 IMPORTANT | MODERATE |
| Audit Docs | 11 | 🟡 IMPORTANT | LOW |
| Implementation Tracking | 16 | 🟡 IMPORTANT | LOW |
| Public Assets | 4 | 🟢 MODERATE | LOW |

---

### Protection Levels

🔴 **CRITICAL** (1000+ files): Source code, config, CI/CD, database, tests
- **Never modify** without catastrophic failure risk
- Working application depends on these files

🟡 **IMPORTANT** (120 files): Scripts, agent config, recent documentation
- **Minimize changes** - tool-specific or recent analysis
- Changes require careful consideration

🟢 **MODERATE** (4 files): Public assets
- **Avoid accidental deletion**
- Low impact if modified

---

## 16. FINAL WARNING

**Phase 0 is inventory only. READ-ONLY mode.**

Any modification to protected files risks:
- 🔴 Breaking the working application
- 🔴 Breaking the build system
- 🔴 Breaking deployment pipelines
- 🔴 Breaking tests
- 🔴 Database corruption
- 🔴 Agent configuration loss

**If in doubt, PROTECT. Quality over file count reduction.**

---

**Register Completed**: 2026-11-10  
**Protected Files**: 1200+ across all categories  
**Protection Level**: Absolute for working implementations  
**Phase 0 Mode**: READ-ONLY (no modifications permitted)
