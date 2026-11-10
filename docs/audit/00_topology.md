# PHASE 0 — ORIENTATION

**Generated**: 2026-11-05 (Saturday)  
**Auditor**: Principal Engineer (acquisition due-diligence)  
**Repository**: https://github.com/Joshanihub/AIRBnB

---

## REPOSITORY STRUCTURE

**Type**: Monorepo (3 packages in single repo)  
**Root**: `c:\Dev\AIRBnB`

### Package Structure
```
AIRBnB/                          # Root folder - name NOT updated to Hearth
├── package.json                  # "hearth" v0.1.0 — web app
├── bnb-backend/                  # Express.js backend
│   └── package.json              # "bnb-backend" v1.0.0
├── bnb-mobile/                   # React Native mobile
│   └── package.json              # "bnb-mobile" v1.0.0
├── .next/                        # Next.js dev build cache
├── .next-final/                  # Next.js prod build (custom distDir)
└── docs/                         # 50+ markdown documentation files
```

### Package Managers [KNOWN]
- **Root (web)**: npm — `package-lock.json` present
- **Backend**: npm — `package-lock.json` present  
- **Mobile**: npm — `package-lock.json` present
- **No yarn.lock or pnpm-lock.yaml found**

### Node Version [UNKNOWN — missing in all package.json engines fields]
- Root `package.json` has NO engines field defined
- Backend and mobile also missing Node version requirement
- **Risk**: No version enforcement — could break on different Node versions

---

## GIT STATE

### Current Branch [KNOWN]
```
* main (HEAD)
  remotes/origin/HEAD -> origin/main
  remotes/origin/main
  feat/prisma-migration-feat-001 (local branch, not pushed)
```

### Remote [KNOWN]
```
origin  https://github.com/Joshanihub/AIRBnB (fetch)
origin  https://github.com/Joshanihub/AIRBnB (push)
```

### Working Tree [KNOWN]
- **Status**: Clean — no uncommitted or untracked files
- **Branch position**: In sync with origin/main (latest push: f646ba6)
- **Stash**: 1 stashed change — "Temporary stash before merging feature/remove-supabase"

### Last 10 Commits [KNOWN]
```
f646ba6 (HEAD -> main, origin/main) fix: remove custom distDir to fix Vercel deployment
76def1b chore: Remove redundant documentation file
66928d3 Revert "docs: Add final CI/CD status report"
a45cbe9 Merge branches 'main' and 'main' of https://github.com/Joshanihub/AIRBnB
e1082e4 fix(ci): Update Node.js to v22 and sync package-lock.json
95c1115 test: Add E2E auth tests and phase baseline (WIP)
4e476d4 feat: Add JWT-based API clients for web and mobile
e73aedb docs: Add verification and baseline reports for Supabase removal
4502467 feat: Replace Supabase auth with backend JWT authentication
cd1d071 chore: update gitignore to prevent redundant files per cleanup policy
```

**Key findings from commit history**:
1. Recent Supabase removal (commits 4502467, e73aedb, 4e476d4, 95c1115)
2. Node.js version changed to v22 (e1082e4)
3. Vercel deployment fixes (f646ba6)
4. Documentation cleanup commits (76def1b, cd1d071)

### Migration Branch [KNOWN]
- **feat/prisma-migration-feat-001**: Exists locally, not merged, contains Prisma migration work
- Last commit on branch: 44cefd6 "Migrate auth controller to Prisma"
- **Status**: Appears to be superseded by main branch Supabase removal work

---

## LARGEST FILES [KNOWN]

All largest files are build caches (`.next/` and `.next-final/`):
```
.next/cache/webpack/client-production/0.pack          148.39 MB
.next/cache/webpack/server-production/0.pack          272.65 MB
.next-final/cache/webpack/client-production/0.pack    470.56 MB
.next-final/cache/webpack/server-production/0.pack    669.43 MB
```

**Finding**: Build caches NOT in .gitignore — potential repo bloat [CHECK .gitignore in Phase 7]

---

## DOCUMENTATION INVENTORY

### Root-Level Markdown Files [KNOWN] (8 files, all recent)
```
VERIFICATION_REPORT.md                  2026-11-05 15:47  # Supabase removal verification
PHASE1_PRODUCTION_READINESS_BASELINE.md 2026-11-05 15:30  # Production readiness baseline
SUPABASE_REMOVAL_COMPLETE.md            2026-11-05 15:28  # Supabase removal report
PHASE1_BASELINE_REPORT.md               2026-11-05 15:09  # Phase 1 baseline
repo-audit.md                           2026-11-05 14:56  # Repository audit
MANUAL_E2E_TEST.md                      2026-11-05 14:44  # Manual E2E testing guide
MIGRATION_VERIFICATION.md               2026-11-05 14:35  # Migration checklist
README.md                               2026-10-29 18:45  # Project README
```

**Status**: All 8 files created in last week (Phase 1 work artifacts)

### docs/ Directory [KNOWN] (49 files)
**Most recent**: `docs/implementation/SENTRY_COMPLETE_SETUP.md` (2026-11-01)  
**Oldest recent batch**: 49 files all dated 2026-10-29 18:45 (bulk commit)

**Categories found**:
- **Implementation reports**: PHASE_0_BASELINE_REPORT.md, PHASE_1B_COMPLETION_REPORT.md, PHASE_1C_PREPARATION_REPORT.md
- **Security**: SECURITY_AUDIT.md, SECURITY_VERIFICATION_COMPLETE.md, SECURITY_REMEDIATION.md, SECURITY_AND_GIT_SETUP.md
- **Super Admin**: SUPER_ADMIN_IMPLEMENTATION_COMPLETE.md, SUPER_ADMIN_ASSESSMENT.md, SUPER_ADMIN_TESTING_GUIDE.md
- **Deployment**: DEPLOYMENT.md, DEPLOYMENT_READY.md, DEPLOYMENT_RUNBOOK.md, DEPLOY_QUICK_START.md, QUICK_DEPLOYMENT_GUIDE.md (5 overlapping docs)
- **Testing**: TESTING_CHECKLIST.md, QUICK_START_PASSWORD_TESTING.md
- **Messaging**: MESSAGING_IMPLEMENTATION.md, MESSAGING_API.md
- **General**: START_HERE.md, TROUBLESHOOTING.md, CONTRIBUTING.md, AUDIT_RESULTS.md, etc.

**Finding**: MASSIVE documentation sprawl — 49 docs in /docs, 8 in root = 57 total. High duplication likelihood.

### Rule Files [KNOWN]

#### .agents/rules/air.md [KNOWN — dated unknown, file exists]
- **Purpose**: "CURSOR IDE RULES & ENGINEERING GOVERNANCE"
- **Version**: 2.0 | Owner: Josh
- **Stack claim**: "Next.js 15 + Express + RN + Supabase"
- **Product claim**: "Hearth — a Kenyan-market property rental platform"
- **Content**: Comprehensive engineering rules, design system, workflow, QA gates

#### .kiro/steering/cleanup-policy.md [KNOWN — file exists]
- **Purpose**: "Automatic cleanup of redundant, obsolete, and duplicate files"
- **Inclusion**: auto (Kiro AI triggers this automatically)
- **Content**: Policy for removing redundant files, obsolete migrations, duplicate configs

### Other Rule Files [SEARCH NEEDED]
- **.cursorrules**: Not found in root scan
- **.cursor/**: Not found
- **CLAUDE.md**: Not found
- **AGENTS.md**: Not found
- **copilot instructions**: Not found

---

## CONTRADICTIONS DISCOVERED (Phase 0)

### 1. Project Name [CRITICAL]
**README.md claims** (2026-10-29): "BNB Platform" — "BNB is now Supabase-first"  
**.agents/rules/air.md claims**: "Hearth — a Kenyan-market property rental platform"  
**package.json shows**: `"name": "hearth"`  
**Folder names**: `bnb-backend`, `bnb-mobile`, root folder `AIRBnB`

**VERDICT**: Name transition incomplete. Code uses "Hearth" internally, folders use "bnb", README uses "BNB". [CONTRADICTS claim "AIRBnB is a retired internal name"]

### 2. Supabase Status [CRITICAL]
**README.md claims** (2026-10-29): "BNB is now Supabase-first. Supabase Auth and Supabase Postgres are the source of truth"  
**Git commits show** (2026-11-05): "feat: Replace Supabase auth with backend JWT authentication", "Supabase removal complete"  
**Grep results show**: ZERO `@supabase` imports in src/ or bnb-backend/src/  
**next.config.js shows**: Supabase env vars still referenced (NEXT_PUBLIC_SUPABASE_URL, etc.)  
**bnb-backend/src/config/env.ts shows**: Supabase env vars marked "optional for backward compatibility"

**VERDICT**: README.md is STALE (6 days old). Supabase was removed 2026-11-05. Backend now uses JWT + Neon. [CONTRADICTS claim "Supabase is being fully removed"]

### 3. Stack Version Claims [CRITICAL]
**.agents/rules/air.md claims**: "Next.js 15 | React 19"  
**package.json shows** (web): `"next": "^16.2.7"`  
**Git history shows**: No mention of Next.js 15 → 16 migration

**VERDICT**: Rules file is STALE. Next.js 16 is in use. [PARTIAL CONTRADICTION — React 19 may be correct, need to verify]

### 4. Market Claim [TO VERIFY]
**.agents/rules/air.md claims**: "Kenyan-market property rental platform"  
**Prior claim given**: "Hearth is a GLOBAL platform (not Kenya-only)"

**VERDICT**: [UNKNOWN — need to check code for market restrictions, currency, localization]

---

## PHASE 0 FINDINGS

1. **Monorepo with mismatched names**: Root folder "AIRBnB", packages "bnb-*", internal name "Hearth"
2. **Documentation explosion**: 57 markdown files across root + /docs with high duplication risk
3. **README.md is dangerously stale**: Claims Supabase-first architecture that was removed 6 days later
4. **No Node.js version pinning**: Missing engines field in all package.json files
5. **Build cache bloat**: 1.5+ GB of .next caches possibly committed (need gitignore check)
6. **Stashed migration work**: Supabase removal work was stashed, indicating messy merge
7. **Orphaned migration branch**: feat/prisma-migration-feat-001 not merged or deleted
8. **Recent frantic activity**: 10+ commits in last 7 days, all migration/cleanup related

---

## NEXT PHASE REQUIREMENTS

Phase 1 must extract and verify:
- Design system rules (orange theme enforcement)
- Workflow rules (QA gates, commit format)
- Security rules (auth on every route)
- Whether these rules are ENFORCED vs documented aspirations

**Status**: Phase 0 complete. Moving to Phase 1.
