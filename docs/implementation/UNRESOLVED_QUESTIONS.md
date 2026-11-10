# Phase 0: Unresolved Questions

**Date**: 2026-11-10  
**Purpose**: Issues requiring owner decisions before Phase H cleanup  
**Protocol**: Document uncertainty, provide analysis, request specific decisions

---

## PHILOSOPHY

This register contains:
- Files with unclear purpose or status
- Consolidation decisions requiring business/product judgment
- Agent configuration questions (tool-specific concerns)
- Trade-offs where evidence doesn't clearly indicate best path

**Principle**: When evidence is insufficient or conflicting, defer to owner rather than guess.

---

## SUMMARY

| Category | Questions | Impact if Unresolved |
|----------|-----------|---------------------|
| Uncertain Files | 1 | May keep obsolete file or delete useful one |
| Agent Configuration | 3 | Risk breaking tool-specific setup |
| Documentation | 2 | May preserve outdated or delete useful docs |
| Architecture | 1 | Unclear product naming strategy |
| **Total** | **7** | Deferred to Phase H or owner decision |

---

## 1. UNCERTAIN FILES

### Q1.1: proxy.ts - Is this file actively used?

**File**: `proxy.ts` (root directory)  
**Size**: 1.7 KB  
**Last Modified**: Nov 5, 2026

#### Background

File contains Next.js JWT authentication middleware with route protection logic.

**Created during**: Supabase → Neon/JWT migration (Nov 5)

**Git History**:
```
4502467 feat: Replace Supabase auth with backend JWT authentication
ff2190d On main: Temporary stash before merging feature/remove-supabase  
1493fa1 fix: Migrate to Next.js 16 proxy convention
```

#### Evidence Collected

**Import Search**: No imports found
```bash
$ grep -r "import.*proxy" . --include="*.ts" --include="*.tsx"
# Result: No matches (only npm package "proxy-from-env")
```

**File Path References**: None found
```bash
$ grep -r "proxy\.ts" . --include="*.json" --include="*.yml"
# Result: No matches
```

**Next.js Conventions**:
- Standard middleware: `middleware.ts` (in root or `src/`)
- This file named `proxy.ts` (non-standard)

#### Possible Interpretations

1. **Obsolete experiment**: Created during migration, replaced by proper middleware
2. **Documentation reference**: Kept as implementation example
3. **Future use**: Planned for specific proxy use case
4. **Next.js convention**: Auto-loaded by framework (unlikely given name)
5. **Active middleware**: Using non-standard name for specific reason

#### Question for Owner

**DECISION REQUIRED**: What should be done with `proxy.ts`?

**Options**:

- **A**: Delete (if obsolete migration experiment)
  - Risk: Low (no imports found)
  - Benefit: Removes clutter

- **B**: Rename to `src/middleware.ts` (if should be active middleware)
  - Risk: Medium (may change behavior if Next.js finds it)
  - Benefit: Follows Next.js conventions

- **C**: Move to `docs/reference/middleware-implementation.ts` (if documentation)
  - Risk: None
  - Benefit: Preserves as reference without confusion

- **D**: Keep as-is (if actively used via convention)
  - Risk: None (status quo)
  - Benefit: No change if working

**Recommendation**: Need owner clarification on intent

**Impact of Leaving Unresolved**: File remains in root, unclear if it serves purpose

---

## 2. AGENT CONFIGURATION QUESTIONS

### Q2.1: Can .agents/ configuration be consolidated with bnb-backend/.agents/?

**Context**: Two separate .agents/ directories:
- `.agents/` (root) - 14 files: reports, rules, workflows, scripts, tasks
- `bnb-backend/.agents/skills/` (backend) - 71 files: Prisma skills

#### Current Structure

**Root .agents/**:
```
.agents/
├── reports/ - Phase reports (4 files)
├── rules/ - AIR instructions (air.md)
├── workflows/ - Workflow definitions (airwork.md)
├── scripts/ - Automation scripts (1 file)
└── tasks/ - FEAT task artifacts (7 files)
```

**Backend .agents/**:
```
bnb-backend/.agents/skills/
├── prisma-cli/ (21 files)
├── prisma-client-api/ (10 files)
├── prisma-compute/ (7 files)
├── prisma-database-setup/ (8 files)
├── prisma-driver-adapter-implementation/ (1 file)
├── prisma-mongodb-upgrade/ (6 files)
├── prisma-postgres-setup/ (6 files)
├── prisma-postgres/ (5 files)
└── prisma-upgrade-v7/ (8 files)
```

#### Analysis

**Different Purposes**:
- Root: General agent rules, workflows, historical task records
- Backend: Backend-specific Prisma ORM skills

**Different Scopes**:
- Root: Monorepo-wide configuration
- Backend: Backend package-specific skills

#### Question for Owner

**DECISION REQUIRED**: Should agent configurations be consolidated?

**Options**:

- **A**: Keep separate (current state)
  - Rationale: Different scopes (monorepo vs backend)
  - Rationale: Backend skills are package-specific
  - Risk: None
  - Benefit: Clear separation of concerns

- **B**: Consolidate skills under root .agents/
  - Rationale: Single agent configuration location
  - Risk: May break backend-specific tool expectations
  - Risk: Kiro may not find backend skills if moved
  - Benefit: Centralized configuration

- **C**: Move root .agents/ contents to bnb-backend/.agents/
  - Rationale: All agent config in one place
  - Risk: Monorepo-wide rules in backend package (wrong scope)
  - Risk: Breaks existing references
  - Benefit: Single location

**Recommendation**: **KEEP SEPARATE** (Option A)

**Justification**:
- Root .agents/ = Monorepo-wide configuration (air.md rules, workflows)
- Backend .agents/ = Backend-specific skills (Prisma operations)
- Different tools may expect different locations
- No apparent benefit to consolidation
- Risk of breaking tool-specific expectations

**Owner Decision**: Approve keeping separate, or override with consolidation plan?

**Impact of Leaving Unresolved**: Structures remain separate (low risk)

---

### Q2.2: Are Prisma skills (71 files) all required, or can they be consolidated?

**Context**: `bnb-backend/.agents/skills/` contains 71 files across 9 Prisma skill sets

#### Skill Sets

1. **prisma-cli** (21 files) - Prisma CLI commands
2. **prisma-client-api** (10 files) - Prisma Client API usage
3. **prisma-compute** (7 files) - Prisma Compute platform (may not be used)
4. **prisma-database-setup** (8 files) - Database connection setup
5. **prisma-driver-adapter-implementation** (1 file) - Driver adapters
6. **prisma-mongodb-upgrade** (6 files) - MongoDB migration (Hearth uses PostgreSQL)
7. **prisma-postgres-setup** (6 files) - PostgreSQL setup
8. **prisma-postgres** (5 files) - Prisma Postgres platform
9. **prisma-upgrade-v7** (8 files) - Prisma v7 upgrade guide

**Total**: 71 files, ~300 KB

#### Question for Owner

**DECISION REQUIRED**: Should Prisma skills be pruned or kept as-is?

**Considerations**:

**May be unnecessary**:
- ❓ prisma-compute (7 files) - Is Hearth using Prisma Compute platform?
- ❓ prisma-mongodb-upgrade (6 files) - Hearth uses PostgreSQL, not MongoDB
- ❓ prisma-postgres platform (5 files) - Different from prisma-postgres-setup, may be redundant

**Likely necessary**:
- ✅ prisma-cli (21 files) - CLI commands for migrations, schema, etc.
- ✅ prisma-client-api (10 files) - API usage in application code
- ✅ prisma-database-setup (8 files) - Database connections
- ✅ prisma-postgres-setup (6 files) - PostgreSQL-specific setup
- ✅ prisma-upgrade-v7 (8 files) - Version upgrade guide

**Risk of Removal**:
- 🔴 Kiro may need these skills for database operations
- 🔴 Removing may break Kiro's ability to work with Prisma
- 🔴 Skills may be loaded dynamically by skill name

**Options**:

- **A**: Keep all 71 files (safest)
  - Risk: None (current state)
  - Benefit: No risk of breaking Kiro
  - Downside: May include unused skills

- **B**: Remove MongoDB-specific skills (6 files)
  - Risk: Low (Hearth doesn't use MongoDB)
  - Benefit: Removes clearly irrelevant files
  - Question: Are these loaded dynamically?

- **C**: Remove Compute/Postgres platform skills (12 files)
  - Risk: Medium (unclear if used)
  - Benefit: Prunes possibly unused platform-specific docs

**Recommendation**: **KEEP ALL** (Option A) - Tool-specific config, unknown dependencies

**Owner Decision**: Override if certain skills are not needed?

**Impact of Leaving Unresolved**: All 71 files remain (safest path)

---

### Q2.3: Should .agents/tasks/supabase-removal/ be archived or kept?

**Location**: `.agents/tasks/supabase-removal/` (7 files)

**Content**:
- `task.json` - Task metadata
- `context.json` - Project context
- `investigation.md` - Investigation report (37 KB)
- `features/FEAT-001.json` through `FEAT-005.json` - Feature implementations

**Purpose**: Historical record of Nov 5 Supabase → Neon migration using FEAT-based workflow

#### Question for Owner

**DECISION REQUIRED**: What should be done with Supabase removal task artifacts?

**Options**:

- **A**: Keep in .agents/tasks/ (current location)
  - Rationale: Historical record of FEAT workflow
  - Rationale: May be referenced by future agents
  - Risk: None
  - Benefit: Preserves workflow execution history

- **B**: Move to docs/implementation/archive/supabase-removal-feat/
  - Rationale: Task is complete, belongs in documentation archive
  - Rationale: Reduces .agents/ clutter
  - Risk: May break references if agents look for tasks
  - Benefit: Better organization

- **C**: Delete (if no historical value)
  - Rationale: Migration complete, artifacts no longer needed
  - Risk: Loses historical record of FEAT workflow
  - Benefit: Reduces file count

**Recommendation**: **KEEP** (Option A) or **RELOCATE** (Option B)

**Justification**:
- Completed task, but valuable historical record
- Shows how FEAT workflow was used for migration
- investigation.md (37 KB) contains detailed migration analysis
- No strong reason to delete

**Owner Decision**: Keep in place, relocate to docs, or delete?

**Impact of Leaving Unresolved**: Files remain in .agents/tasks/ (safe)

---

## 3. DOCUMENTATION QUESTIONS

### Q3.1: Is PROGRESS_MAP.md current or outdated?

**File**: `docs/PROGRESS_MAP.md`  
**Size**: 29.6 KB  
**Last Modified**: Oct 29, 2026

**Content**: Development progress tracking document

#### Question

**DECISION REQUIRED**: Is PROGRESS_MAP.md still current?

**Options**:

- **A**: Keep (if actively maintained)
  - Current Phase A-H tracking in `docs/implementation/IMPLEMENTATION_STATUS.md`
  - May duplicate newer tracking
  
- **B**: Archive (if superseded)
  - Move to `docs/archive/` if no longer maintained
  
- **C**: Update (if should be current but outdated)
  - Requires content review and updates

**Owner Decision**: Is this document current, outdated, or should it be updated?

**Impact of Leaving Unresolved**: File remains in docs/ (safe but may be outdated)

---

### Q3.2: Are Supabase references in non-migrated docs intentional historical context?

**Context**: Many docs/ files contain Supabase references

**Examples**:
- `docs/LOGIN_FLOWS_REAL_WORLD.md` - May describe historical Supabase login flows
- `docs/OPTIONAL_FEATURES.md` - May reference Supabase-based features
- Deployment guides (identified for consolidation)

**Already Identified for Update**:
- ✅ Deployment guides (consolidation includes Supabase → Neon updates)
- ✅ Summary docs (consolidation includes migration notes)

**Unclear**:
- ❓ Other docs with Supabase references - update all or keep some as historical?

#### Question for Owner

**DECISION REQUIRED**: Should ALL Supabase references be removed, or preserve some for historical context?

**Options**:

- **A**: Remove all Supabase references (current architecture only)
  - Benefit: Documentation fully current
  - Downside: Loses historical context
  
- **B**: Keep some with "Historical Note" headers
  - Benefit: Preserves architectural history
  - Benefit: May explain past decisions
  - Downside: May confuse new developers

- **C**: Move Supabase-referencing docs to docs/archive/historical/
  - Benefit: Clear separation (current vs historical)
  - Benefit: Preserves history without confusion
  - Downside: Requires more reorganization

**Recommendation**: Option C (move to archive) or Option B (add historical notes)

**Owner Decision**: Preferred approach for handling Supabase references?

**Impact of Leaving Unresolved**: Supabase references remain in docs (may confuse)

---

## 4. ARCHITECTURE QUESTIONS

### Q4.1: What is the official product name: AIRBnB, Hearth, or both?

**Context**: Inconsistent naming across codebase

**Found**:
- Repository name: `AIRBnB`
- Package name: `bnb-*` (bnb-backend, bnb-mobile)
- Documentation: Mix of "AIRBnB" and "Hearth"
- Code comments: "Hearth platform", "Hearth Mobile", "Hearth API"
- JWT tokens: "hearth_access_token", "hearth_refresh_token"
- Database: "Hearth platform monorepo"

#### Question for Owner

**DECISION REQUIRED**: What is the canonical product name?

**Options**:

- **A**: AIRBnB (repository name)
  - Update all "Hearth" references to "AIRBnB"
  - Update JWT token keys, code comments
  
- **B**: Hearth (newer branding?)
  - Update repository name (if possible)
  - Update package names (breaking change)
  - Update documentation
  
- **C**: Both (different contexts)
  - Repository: AIRBnB
  - Product brand: Hearth
  - Keep mixed usage

**Evidence**:
- docs/audit/07_repo_hygiene.md identifies product name inconsistency
- Phase A includes "A5: Product name consistency" as critical item

**Owner Decision**: 
1. What is the official product name?
2. Should naming be standardized across all files?
3. If renaming, what is the priority (Phase A or later)?

**Impact of Leaving Unresolved**: Naming remains inconsistent (Phase A item)

**Note**: This is identified in Phase A scope, so likely to be addressed there.

---

## 5. CONSOLIDATION JUDGMENT CALLS

### Q5.1: IMPLEMENTATION_SUMMARY_PHASE3.md - Keep separate or consolidate?

**File**: `docs/IMPLEMENTATION_SUMMARY_PHASE3.md` (8.7 KB)

**Current Plan**: KEEP separate (specific Phase 3 feature documentation)

**Alternative View**: Could be consolidated with other summaries

#### Question

**DECISION REQUIRED**: Confirm keeping Phase 3 summary separate?

**Rationale for Keeping Separate**:
- Documents specific feature (switch user functionality)
- Different scope than general summaries
- Useful as feature reference

**Rationale for Consolidating**:
- Another "summary" document
- May be redundant with feature docs

**Owner Decision**: Keep separate or include in consolidation?

**Impact of Leaving Unresolved**: File remains separate (current plan)

---

## 6. TECHNICAL QUESTIONS

### Q6.1: Should tsconfig.tsbuildinfo be added to .gitignore globally?

**Context**: `tsconfig.tsbuildinfo` found in repository (should be ignored)

**Current .gitignore**: Does not include `*.tsbuildinfo` pattern

**Question**: Add `*.tsbuildinfo` pattern to root .gitignore?

**Impact**:
- May affect bnb-backend/ and bnb-mobile/ if they generate their own
- Standard practice: build caches should not be committed

**Owner Decision**: Add `*.tsbuildinfo` to .gitignore?

**Recommendation**: YES (standard practice)

**Impact of Leaving Unresolved**: Build cache may be committed again

---

## 7. DECISION TRACKING

### Required Decisions Summary

| ID | Question | Impact | Urgency |
|----|----------|--------|---------|
| Q1.1 | proxy.ts purpose | Low | Phase H |
| Q2.1 | Agent config consolidation | Medium | Phase H |
| Q2.2 | Prisma skills pruning | Low | Phase H |
| Q2.3 | Supabase task artifacts | Low | Phase H |
| Q3.1 | PROGRESS_MAP.md status | Low | Phase H |
| Q3.2 | Supabase ref strategy | Medium | Phase H |
| Q4.1 | Product name | High | **Phase A** |
| Q5.1 | Phase 3 summary | Low | Phase H |
| Q6.1 | .gitignore for tsbuildinfo | Low | Phase H |

---

### Decisions by Phase

**Phase A (Critical Blockers)**:
- Q4.1: Product name consistency (already in Phase A scope)

**Phase H (Repository Cleanup)**:
- Q1.1: proxy.ts disposition
- Q2.1: Agent configuration structure
- Q2.2: Prisma skills scope
- Q2.3: Task artifacts location
- Q3.1: PROGRESS_MAP.md status
- Q3.2: Supabase reference strategy
- Q5.1: Phase 3 summary disposition
- Q6.1: .gitignore update

---

## 8. RECOMMENDATIONS

### Conservative Defaults (If Owner Does Not Decide)

**Phase 0 (Inventory)**:
- ✅ Document all questions
- ✅ Provide analysis and options
- ✅ Recommend safest path
- ✅ Do NOT make changes without owner approval

**Phase H (Cleanup)**:

Apply these defaults if no owner decision:

1. **Q1.1 (proxy.ts)**: KEEP (unclear purpose, no imports but recent modification)
2. **Q2.1 (Agent config)**: KEEP SEPARATE (different scopes, tool-specific)
3. **Q2.2 (Prisma skills)**: KEEP ALL (tool-specific, unknown dependencies)
4. **Q2.3 (Task artifacts)**: KEEP IN PLACE (historical record, no harm)
5. **Q3.1 (PROGRESS_MAP)**: KEEP (may be current, low risk)
6. **Q3.2 (Supabase refs)**: ADD NOTES (preserve with context, don't remove)
7. **Q4.1 (Product name)**: ADDRESSED IN PHASE A (A5 scope item)
8. **Q5.1 (Phase 3 summary)**: KEEP SEPARATE (specific feature doc)
9. **Q6.1 (.gitignore)**: ADD PATTERN (standard practice, safe)

**Principle**: When in doubt, PROTECT. Quality over file count.

---

## 9. OWNER DECISION FORM

### Preferred Decision Method

- [ ] Email responses to specific questions
- [ ] Scheduled decision session
- [ ] Use conservative defaults (approve recommendations)
- [ ] Defer all to Phase H (after Phase A-G complete)

---

### Decision Template

For each question, respond with:

```
Q[ID]: [Question]
Decision: [A/B/C/D]
Rationale: [Brief explanation]
Special instructions: [Any additional guidance]
```

---

## 10. IMPACT OF DEFERRED DECISIONS

**If all questions remain unresolved**:

- Phase 0 completes successfully (inventory only)
- Phase A proceeds (Q4.1 already in scope as A5)
- Phase H uses conservative defaults:
  - Files stay in place unless explicitly approved for deletion
  - Agent config remains unchanged
  - Documentation preserved with notes rather than removed
  - Quality prioritized over file count reduction

**No blocking impact** - conservative defaults allow safe progress.

---

**Register Completed**: 2026-11-10  
**Questions Identified**: 9  
**Owner Decisions Required**: 8 (1 already in Phase A scope)  
**Blocking Questions**: 0  
**Deferrable to Phase H**: All except Q4.1 (Phase A)
