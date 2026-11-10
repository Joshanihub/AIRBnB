# REPOSITORY HYGIENE PLAN

**Owner Requirement**: Comprehensive repository cleanup  
**Priority**: Mandatory  
**Timing**: Before Phase A + Dedicated cleanup phase before production  
**Date**: 2026-10-31

---

## EXECUTIVE SUMMARY

This plan addresses the owner's requirement for thorough repository hygiene across the entire Hearth codebase. The objective is to eliminate unnecessary clutter while preserving everything useful, required, or intentionally planned for future implementation.

**Approach**: Evidence-based classification of every questionable file into KEEP, RELOCATE, CONSOLIDATE, or REMOVE.

**Non-negotiable principle**: Preserve useful work. The goal is a lean, organized, production-ready repository, not the smallest file count.

---

## PHASE 0: INITIAL INVENTORY (Before Phase A)

### Objective
Create comprehensive repository inventory to inform Phase A implementation and identify immediate blockers.

### Scope
**Target Directories**:
- Root directory (configs, README, package files)
- `src/` (frontend application)
- `bnb-backend/src/` (backend application)
- `bnb-mobile/` (mobile application)
- `docs/` (40 markdown files per audit)
- `.agents/`, `.kiro/` (agent configurations)
- `scripts/` (utility scripts)
- `.github/workflows/` (CI/CD)
- Configuration files (ESLint, TypeScript, Tailwind, etc.)
- Build artifacts (.next, dist, node_modules)

### Known Issues from Audit (Phase 7)
From `docs/audit/07_repo_hygiene.md`:
1. **40 markdown files** in docs/ (redundancy suspected)
2. **4 deployment guides** (consolidation needed)
3. **4 summaries** (consolidation needed)
4. **3 Supabase docs** (obsolete, removal candidate)
5. **2 baseline docs** (potential duplication)
6. **5 duplicate User type definitions** (consolidation needed)
7. **Build artifacts present** (.next, .next-final, 4.85 MB)
8. **3 env files** (.env, .env.local) — verified not tracked, KEEP

### Inventory Method
1. List all files in each directory
2. Read file headers/comments to understand purpose
3. Check git history for last modification
4. Search for imports/references
5. Classify: KEEP / RELOCATE / CONSOLIDATE / REMOVE / INVESTIGATE

### Deliverable
`docs/implementation/PHASE_0_REPOSITORY_INVENTORY.md` containing:
- Complete file list by directory
- File sizes and last modified dates
- Initial classification
- Known duplications
- Immediate concerns

**Estimated Time**: 6-8 hours

---

## CLASSIFICATION CRITERIA

### KEEP (Preserve As-Is)

**Evidence Required**:
- [ ] File is imported/referenced in source code
- [ ] File is required by build/deployment/runtime
- [ ] File is required by package scripts
- [ ] File is required by CI/CD workflows
- [ ] File contains unique, valuable documentation
- [ ] File is a legitimate future implementation spec
- [ ] File is required for testing/security/compliance

**Examples**:
- `package.json`, `tsconfig.json`, `tailwind.config.js`
- All Prisma schema and migrations
- Active source code (src/, bnb-backend/src/, bnb-mobile/)
- Environment templates (.env.example)
- Active tests (verified by test runners)
- CI/CD workflows (used by GitHub Actions)
- README.md (after Phase A rewrite)
- Security policies, compliance docs

### RELOCATE (Move to Appropriate Location)

**Evidence Required**:
- [ ] File is useful but incorrectly located
- [ ] File belongs in docs/ but is in root
- [ ] File is agent instruction in wrong location
- [ ] File is future spec in active development directory
- [ ] Target location is logical and improves organization

**Examples**:
- Implementation specs in src/ → `docs/implementation/`
- Architecture docs in root → `docs/architecture/`
- Agent instructions outside .agents/ → `.agents/`
- Roadmap in scattered locations → `docs/roadmap/`

**Process**:
1. Move file to new location
2. Update all references (imports, links)
3. Add redirect/note in old location if needed
4. Update documentation index

### CONSOLIDATE (Merge Multiple Files)

**Evidence Required**:
- [ ] Multiple files cover same topic
- [ ] Files contain overlapping information
- [ ] One authoritative source is appropriate
- [ ] All unique information can be preserved

**Examples**:
- 4 deployment guides → 1 comprehensive deployment guide
- 4 summary docs → 1 implementation summary
- 5 User type definitions → 1 canonical type + imports
- Duplicate utilities → 1 shared utility module

**Process**:
1. Read all duplicate files completely
2. Extract all unique information
3. Create single authoritative file
4. Update all references to point to new file
5. Remove duplicates only after references updated
6. Document consolidation in hygiene report

### REMOVE (Delete Safely)

**Evidence Required**:
- [ ] No imports or references found (grep verified)
- [ ] Not in package scripts
- [ ] Not required by build/deployment
- [ ] Not required by CI/CD
- [ ] Contains no unique information
- [ ] Git history confirms obsolete status
- [ ] Removal recorded in hygiene report

**Examples**:
- Supabase documentation (after architecture change)
- Superseded implementation reports (if no unique info)
- Build artifacts accidentally committed
- Unused assets (after reference check)
- Dead code (after import check)
- Temporary development files

**Special Cases - DO NOT REMOVE**:
- Environment templates (required for setup)
- Prisma schema/migrations (database critical)
- Deployment configs (required for CD)
- CI/CD workflows (required for automation)
- Security policies (required for compliance)
- Tests protecting existing functionality
- Future implementation specs (if legitimate)

---

## PHASE H: DEDICATED HYGIENE PHASE (Before Production)

### Timing
After Phase D (Housekeeping), before Phase E (Verification).

**Recommended sequence**:
- Phase A: Critical Blockers → DONE
- Phase B: Test Coverage → DONE
- Phase C: Security Hardening → DONE
- Phase D: Housekeeping → DONE
- **Phase H: Repository Hygiene** → NEW (4-6 days)
- Phase E: Production Verification → FINAL

### Phase H Tasks

#### H1: Documentation Cleanup (1-2 days)

**Target**: 40 markdown files in docs/

**Actions**:
1. Read all 40 files, categorize by purpose
2. Identify duplicates (4 deployment guides, 4 summaries, 3 Supabase docs)
3. Consolidate duplicates into authoritative versions
4. Remove obsolete Supabase docs (verify no unique info)
5. Organize remaining docs into logical structure
6. Create/update docs/README.md as index

**Deliverable**: Reduced to ~15-20 well-organized docs

#### H2: Code Duplication Cleanup (1-2 days)

**Target**: 5 duplicate User type definitions

**Actions**:
1. Find all User type definitions (grep verified)
2. Determine canonical location (likely shared types file)
3. Create single authoritative User type
4. Update all imports to reference canonical type
5. Remove duplicate definitions
6. Verify type-check passes

**Also investigate**:
- Duplicate utility functions
- Duplicate constants
- Duplicate validation schemas

**Deliverable**: Single source of truth for shared types

#### H3: Build Artifacts Cleanup (2-4 hours)

**Target**: .next, .next-final, dist/, node_modules/

**Actions**:
1. Verify .gitignore includes all build artifacts
2. Remove any build artifacts accidentally committed
3. Verify .next/ is ignored (should not be in git)
4. Clean local build artifacts: `npm run clean` (if exists)
5. Document proper build artifact handling

**Deliverable**: No build artifacts in git, proper .gitignore

#### H4: Configuration Consolidation (2-4 hours)

**Target**: Redundant config files

**Actions**:
1. Audit all config files (ESLint, TypeScript, Prettier, etc.)
2. Check for duplicates (.eslintrc vs .eslintrc.js vs eslint.config.js)
3. Verify which config files are actually used
4. Remove unused configs (after verification)
5. Document which configs are authoritative

**Deliverable**: Single authoritative config per tool

#### H5: Scripts Audit (2-4 hours)

**Target**: scripts/ directory + package.json scripts

**Actions**:
1. List all scripts in scripts/ directory
2. Check which are referenced in package.json
3. Check which are used by CI/CD
4. Remove unused scripts (after verification)
5. Document purpose of remaining scripts
6. Verify script permissions and shebangs

**Deliverable**: Only useful scripts remain, all documented

#### H6: Asset Cleanup (2-4 hours)

**Target**: public/, assets/, images/

**Actions**:
1. List all assets
2. Grep for asset references in code
3. Identify unused assets
4. Verify no runtime dynamic loading
5. Remove confirmed unused assets
6. Optimize remaining assets (compression, format)

**Deliverable**: Only referenced assets remain

#### H7: Test Cleanup (2-4 hours)

**Target**: __tests__/, *.test.ts, *.spec.ts

**Actions**:
1. List all test files
2. Verify which tests are run by test runners
3. Identify obsolete tests (testing removed features)
4. Remove obsolete tests (after verification)
5. Organize tests into consistent structure
6. Update test documentation

**Deliverable**: Only active, useful tests remain

#### H8: Agent Configuration Cleanup (2-4 hours)

**Target**: .agents/, .kiro/, .claude/, .windsurf/

**Actions**:
1. Identify all agent instruction directories
2. Check for duplicates (same skills in multiple locations)
3. Consolidate to single agent config location (.agents/)
4. Remove obsolete agent instructions (Supabase-related)
5. Verify agent instructions match current architecture

**From file tree**: Duplicate skills exist in:
- `.agents/skills/`
- `.claude/skills/`
- `.windsurf/skills/`
- `bnb-backend/.agents/skills/`
- `bnb-backend/.claude/skills/`
- `bnb-backend/.windsurf/skills/`

**Deliverable**: Single authoritative agent config location

#### H9: Mobile App Cleanup (If Time Permits)

**Target**: bnb-mobile/

**Actions**:
1. Verify mobile app state (not fully inspected in Gate 0)
2. Check for Supabase remnants
3. Check for duplicate components/utilities
4. Verify build configuration
5. Document mobile-specific cleanup needs

**Deliverable**: Mobile app cleanup report

---

## DIRECTORY ORGANIZATION GUIDELINES

### Recommended Structure

```
hearth/                           # Root
├── .agents/                      # Agent instructions (SINGLE LOCATION)
│   ├── rules/                   # Project rules and policies
│   ├── skills/                  # Agent skills
│   └── workflows/               # Agent workflows
├── .github/workflows/           # CI/CD (keep as-is)
├── docs/                        # All documentation
│   ├── README.md                # Documentation index
│   ├── architecture/            # Architecture decisions and diagrams
│   ├── deployment/              # Deployment guides (SINGLE GUIDE)
│   ├── implementation/          # Implementation reports and status
│   ├── integrations/            # Third-party integration guides
│   ├── operations/              # Operational procedures
│   ├── roadmap/                 # Future plans and specs
│   └── security/                # Security policies and audits
├── scripts/                     # Utility scripts (documented)
├── src/                         # Frontend (web app)
├── bnb-backend/                 # Backend (API server)
├── bnb-mobile/                  # Mobile (React Native/Expo)
├── public/                      # Static assets (only referenced)
├── package.json                 # Root workspace config
├── README.md                    # Main project README
└── [config files]               # One per tool (ESLint, TS, Tailwind, etc.)
```

**Principles**:
1. **Single source of truth**: No duplicate agent directories
2. **Logical grouping**: Documentation organized by purpose
3. **Flat where possible**: Don't over-nest directories
4. **Clear naming**: Directory names indicate purpose
5. **No empty directories**: Create only when needed

### Directories to Consolidate/Remove

**Remove** (duplicate agent configs):
- `.claude/` → consolidate to `.agents/`
- `.windsurf/` → consolidate to `.agents/`
- `bnb-backend/.agents/` → consolidate to root `.agents/`
- `bnb-backend/.claude/` → consolidate to root `.agents/`
- `bnb-backend/.windsurf/` → consolidate to root `.agents/`

**Organize** (docs/ structure):
- Create architecture/, deployment/, implementation/, etc. as needed
- Move scattered docs into appropriate subdirs
- Maintain flat structure where possible (don't over-categorize)

---

## EVIDENCE-BASED DELETION CHECKLIST

Before removing ANY file, complete this checklist:

### 1. Import/Reference Check
```bash
# Search for file imports
grep -r "import.*filename" .
grep -r "require.*filename" .
grep -r "from.*filename" .

# Search for file references
grep -r "filename" package.json
grep -r "filename" tsconfig.json
grep -r "filename" .github/workflows/
```

### 2. Package Script Check
```bash
# Check if file is referenced in scripts
grep "filename" package.json
grep "filename" bnb-backend/package.json
grep "filename" bnb-mobile/package.json
```

### 3. CI/CD Check
```bash
# Check if file is used in workflows
grep "filename" .github/workflows/*.yml
```

### 4. Dynamic Loading Check
```bash
# Check for dynamic imports/requires
grep -r "import(" .
grep -r "require(" .
grep -r "\.src.*=.*filename" .  # Asset loading
```

### 5. Git History Check
```bash
# Check when file was last modified
git log --follow -- path/to/filename

# Check if file is referenced in commits
git log --all --grep="filename"
```

### 6. Unique Information Check
- [ ] Read file completely
- [ ] Compare with similar files
- [ ] Identify any unique information
- [ ] If unique info exists, preserve it elsewhere

### 7. Documentation
**Record in hygiene report**:
- File path
- File purpose (if known)
- Reason for removal
- Evidence supporting removal (grep results, git log, etc.)
- Date removed

**Only after ALL checks pass**: Remove file and record in report.

---

## SPECIAL CASES

### Environment Files
**Files**: .env, .env.local, .env.example, .env.production.template

**Action**: 
- ✅ KEEP .env.example, .env.local.example, .env.production.template
- ✅ KEEP .env, .env.local IF gitignored (verified in Gate 0)
- ❌ NEVER commit actual secrets
- ✅ Verify .gitignore includes .env, .env.local

**Verification**: `git ls-files | grep "\.env$"` → should return only templates

### Prisma Files
**Files**: schema.prisma, migrations/*, prisma client

**Action**: 
- ✅ KEEP ALL Prisma schema and migrations (critical for database)
- ✅ KEEP Prisma client generation config
- ❌ DO NOT remove any migrations (breaks database history)

**Verification**: `npx prisma migrate status` → should show all migrations applied

### CI/CD Workflows
**Files**: .github/workflows/*.yml

**Action**:
- ✅ KEEP all active workflows (5 workflows verified in Gate 0)
- ⚠️ If duplicate workflows exist, consolidate carefully
- ⚠️ Test workflows in separate branch before removing

**Verification**: Check GitHub Actions runs after any workflow changes

### Tests
**Files**: **/*.test.ts, **/*.spec.ts, __tests__/**

**Action**:
- ✅ KEEP all tests protecting existing functionality
- ❌ Remove tests for removed features (after verification)
- ✅ Keep tests for future features if they document expected behavior

**Verification**: `npm test` → all kept tests should pass

### Agent Instructions
**Files**: .agents/, .claude/, .windsurf/, bnb-backend/.agents/

**Action**:
- ✅ Consolidate to SINGLE LOCATION: root .agents/
- ⚠️ Preserve unique skills from each location
- ❌ Remove duplicate skills (same content in multiple places)
- ❌ Remove Supabase-related skills (obsolete after Nov 5 migration)

**Verification**: Agent still works correctly after consolidation

### Future Implementation Specs
**Files**: Roadmap docs, feature specs, integration guides

**Action**:
- ✅ KEEP legitimate future work (preserve in docs/roadmap/ or docs/implementation/)
- ❌ DO NOT mistake unimplemented features for useless files
- ✅ Relocate to appropriate docs/ subdirectory if scattered
- ✅ Clearly label as "Future" or "Planned"

**Examples to KEEP**:
- Integration guides for services not yet wired (if planned)
- Feature specs for roadmap items
- Architecture decisions for future phases

**Examples to REMOVE**:
- Abandoned POCs with no plan to continue
- Superseded architecture proposals (if decision made differently)

---

## PHASE H DELIVERABLE: HYGIENE REPORT

**File**: `docs/implementation/REPOSITORY_HYGIENE_REPORT.md`

### Required Sections

#### 1. Repository Inventory
- Total files by directory
- File sizes and growth over time
- Last modified dates (git log analysis)

#### 2. Duplicate and Redundant Findings
- Documentation duplicates (4 deployment guides → 1)
- Code duplicates (5 User types → 1)
- Configuration duplicates (multiple ESLint configs → 1)
- Agent instruction duplicates (3 locations → 1)

#### 3. Files Removed
**Table format**:
| File Path | Size | Reason | Evidence | Date Removed |
|-----------|------|--------|----------|--------------|
| docs/supabase-guide.md | 5KB | Obsolete (Supabase removed Nov 5) | No references found | 2026-10-31 |

#### 4. Files Relocated
**Table format**:
| Original Path | New Path | Reason | References Updated |
|---------------|----------|--------|--------------------|
| root/architecture-decisions.md | docs/architecture/decisions.md | Better organization | README.md, index |

#### 5. Documentation Consolidated
**Table format**:
| Original Files (4) | Consolidated To | Unique Info Preserved |
|--------------------|-----------------|----------------------|
| deploy-guide-1.md, deploy-guide-2.md, deploy-guide-3.md, deploy-vercel.md | docs/deployment/guide.md | ✅ All deployment targets |

#### 6. Unused Assets and Code
- Assets removed (after reference check)
- Dead code removed (after import check)
- Obsolete utilities removed

#### 7. Important Files Preserved
- Files kept despite appearing unused (with reasoning)
- Future implementation specs preserved
- Critical configs preserved

#### 8. Future-Use Files
**Table format**:
| File Path | Purpose | Planned For | Relocated To |
|-----------|---------|-------------|--------------|
| docs/kafka-integration.md | Kafka setup guide | Phase C (if approved) | docs/integrations/ |

#### 9. Configuration and Build Cleanup
- Build artifacts removed
- Config files consolidated
- .gitignore updated

#### 10. Remaining Recommendations
- Files needing owner decision (unclear if useful)
- Organizational improvements for future
- Monitoring recommendations (prevent clutter return)

### Metrics Section
- Files before: X
- Files after: Y
- Files removed: Z
- Files relocated: N
- Files consolidated: M
- Disk space saved: XX MB
- Documentation reduction: XX%

---

## VERIFICATION AFTER CLEANUP

### Build Verification
```bash
# Frontend
npm run type-check
npm run lint
npm run build

# Backend
cd bnb-backend
npm run build
npm test

# Mobile (if applicable)
cd bnb-mobile
npm run type-check
```

### Import Verification
```bash
# Check for broken imports
npm run type-check  # TypeScript will catch broken imports

# Check for missing modules
npm run build  # Build will fail if imports broken
```

### Reference Verification
```bash
# Check for broken documentation links
# (manual check of README and docs/ index)

# Check for missing assets
npm run build  # Build will fail if required assets missing
```

### Git Verification
```bash
# Review all changes
git status
git diff

# Verify no required files accidentally staged for deletion
git diff --name-status | grep "^D"

# Verify relocated files tracked correctly
git log --follow -- new/path/to/file
```

### Runtime Verification
```bash
# Start development servers
npm run dev  # Frontend
cd bnb-backend && npm run dev  # Backend

# Verify no runtime errors
# Verify functionality intact
```

---

## INTEGRATION WITH PHASE A

### Phase A Prerequisite: Quick Inventory

Before starting Phase A implementation, perform quick inventory to identify immediate blockers:

1. **README.md status** ✅ Already verified (completely stale)
2. **AI service files** ✅ Already verified (ai.service.ts exists, 355 lines)
3. **Brand color files** ✅ Already verified (6 files need updates)
4. **Documentation state** ⚠️ Known issue (40 markdown files, cleanup needed)

**Action**: Proceed with Phase A, note documentation cleanup for Phase H.

### Ongoing Discipline During Phases A-D

While implementing Phases A-D:
- **Don't create new clutter**: Name files clearly, place in correct locations
- **Don't duplicate**: Check if file/function already exists before creating
- **Don't leave temp files**: Clean up after debugging
- **Document as you go**: Update docs/README.md when adding new docs

---

## TIMELINE INTEGRATION

### Revised Implementation Timeline

| Phase | Duration | Focus | Hygiene Integration |
|-------|----------|-------|---------------------|
| Phase 0 | 6-8 hours | Initial Inventory | Complete repository inventory |
| Phase A | 1.5-2.5 days | Critical Blockers | Hygiene discipline (don't add clutter) |
| Phase B | 3-5 days | Test Coverage | Hygiene discipline |
| Phase C | 1-2 weeks | Security Hardening | Hygiene discipline |
| Phase D | 1-2 weeks | Housekeeping | Hygiene discipline |
| **Phase H** | **4-6 days** | **Repository Hygiene** | **Dedicated cleanup phase** |
| Phase E | 1-2 weeks | Production Verification | Verify hygiene maintained |

**Total**: ~6-8 weeks (was 4-6 weeks before hygiene phase added)

---

## SUCCESS CRITERIA

### Quantitative Metrics
- [ ] Documentation reduced by ≥40% (40 files → ~20-25 files)
- [ ] No duplicate User types (5 → 1)
- [ ] No duplicate agent directories (6 → 1)
- [ ] No build artifacts in git
- [ ] No unreferenced assets
- [ ] Single authoritative config per tool

### Qualitative Criteria
- [ ] Repository structure is logical and navigable
- [ ] Documentation is organized and non-redundant
- [ ] All remaining files have clear purpose
- [ ] No "what is this file?" confusion
- [ ] Future developers can onboard quickly
- [ ] CI/CD runs faster (fewer files to process)

### Preservation Criteria
- [ ] All useful work preserved
- [ ] All future specs preserved (if legitimate)
- [ ] All required configs preserved
- [ ] All tests protecting functionality preserved
- [ ] No functionality broken by cleanup

---

## RISK MITIGATION

### Risk 1: Accidentally Deleting Required Files
**Mitigation**:
- Evidence-based deletion checklist (7 checks)
- Grep verification before every deletion
- Record every deletion in hygiene report
- Git allows rollback if needed

### Risk 2: Breaking Imports/References
**Mitigation**:
- Update all references before deleting source
- Run type-check after each change
- Test builds after each phase
- Keep feature branch until verified

### Risk 3: Losing Unique Information
**Mitigation**:
- Read every file completely before deletion decision
- Preserve unique info when consolidating
- Document consolidation process
- Git history preserves content if needed later

### Risk 4: Over-Organizing (Too Many Subdirectories)
**Mitigation**:
- Create subdirectories only when needed (≥5 related files)
- Prefer flat structure where sensible
- Don't split documentation into excessive categories
- Owner reviews organization before finalization

---

## OWNER APPROVAL REQUIRED

### Approval Gates

#### Gate 1: Phase 0 Inventory (Before Phase A)
**Deliverable**: `PHASE_0_REPOSITORY_INVENTORY.md`  
**Decision Point**: Proceed with Phase A or adjust scope?

#### Gate 2: Phase H Plan (After Phase D)
**Deliverable**: Detailed Phase H execution plan based on inventory  
**Decision Point**: Approve cleanup scope or adjust priorities?

#### Gate 3: Phase H Completion (Before Phase E)
**Deliverable**: `REPOSITORY_HYGIENE_REPORT.md`  
**Decision Point**: Approve hygiene state or request changes?

---

## NEXT STEPS

1. **Acknowledge**: Confirm understanding of hygiene requirement
2. **Integrate**: Add Phase 0 (Inventory) and Phase H (Cleanup) to roadmap
3. **Execute Phase 0**: Create repository inventory before Phase A
4. **Maintain Discipline**: Apply hygiene principles during Phases A-D
5. **Execute Phase H**: Dedicated cleanup before production verification
6. **Report**: Deliver comprehensive hygiene report

---

*This plan incorporates the owner's comprehensive repository hygiene requirement into the Hearth implementation programme. All phases will maintain hygiene discipline, with dedicated cleanup before final production verification.*

**Principal Engineer (Kiro Agent)**  
**2026-10-31**
