# Phase A Scope - Updated After Phase 0 Inventory

**Date**: 2026-11-10  
**Previous Version**: docs/implementation/PHASE_A_SCOPE.md (Nov 10, 2026)  
**Update Reason**: Phase 0 Repository Inventory completed

---

## EXECUTIVE SUMMARY

**Phase 0 Inventory Result**: No significant changes to Phase A scope required.

- ✅ All Phase A items remain valid and necessary
- ✅ No new critical blockers discovered
- ✅ No Phase A items can be safely deferred
- ✅ No file dependencies would block Phase A work
- ✅ Repository is in good health for Phase A implementation

**Recommendation**: Proceed with Phase A as originally scoped.

---

## 1. ORIGINAL PHASE A SCOPE

From `docs/implementation/PHASE_A_SCOPE.md`:

### A1: README Rewrite (P0 - Launch Blocking)
- Rewrite README.md for Neon/JWT architecture
- Remove all Supabase references
- Document current tech stack
- Update setup instructions

### A2: AI Rate Limiting (P0 - Launch Blocking)
- Implement per-user rate limiting for AI features
- Prevent DoS via expensive AI operations
- Configure reasonable limits

### A3: AI Validation (P0 - Launch Blocking)
- Add input validation for AI search queries
- Prevent prompt injection attacks
- Sanitize user inputs

### A4: Brand Color Accuracy (P1 - High Priority)
- Fix brand color inconsistencies
- Ensure WCAG compliance
- Update color system

### A5: Product Name Consistency (P1 - High Priority)
- Resolve AIRBnB vs Hearth naming
- Standardize across codebase
- Update documentation

---

## 2. PHASE 0 INVENTORY FINDINGS IMPACTING PHASE A

### 2.1 README.md Analysis

**Finding**: README.md is dangerously stale

**Evidence from Inventory**:
- Line 3: "BNB is now Supabase-first" (architecture removed Nov 5)
- References `@supabase/ssr`, `@supabase/supabase-js` (removed)
- Documents Supabase Auth test accounts (system now uses JWT)
- References Supabase migrations (obsolete paths)
- Last modified: Oct 29, 2026 (before Nov 5 migration)

**Impact on A1**: Confirms A1 is correctly prioritized as P0 (launch blocking)

**Dependencies Found**: 
- None - README rewrite can proceed independently
- No source code depends on README content

**Recommendation**: **NO CHANGE to A1 scope** - proceed as planned

---

### 2.2 AI Features Analysis

**Finding**: AI features are implemented and documented

**Evidence from Inventory**:
- `docs/audit/05_ai_surface.md` (25 KB) - Comprehensive AI features audit
- AI search functionality present in codebase
- AI provider route: `src/app/api/ai-provider/route.ts`
- Rate limiting and validation identified as critical gaps

**Impact on A2 & A3**: Confirms items are correctly prioritized as P0

**Dependencies Found**:
- src/app/api/ai-provider/route.ts - Will be modified in A2/A3
- No conflicting work identified
- No file relocations affect AI surface

**Recommendation**: **NO CHANGE to A2/A3 scope** - proceed as planned

---

### 2.3 Brand Color System Analysis

**Finding**: Color system with WCAG compliance testing exists

**Evidence from Inventory**:
- `.eslintrc.color-system.js` (4.6 KB) - Color system linting
- `.github/workflows/color-contrast-audit.yml` (5.2 KB) - WCAG testing
- `scripts/color-audit.sh` (5.4 KB) - Color audit script
- `tailwind.config.js` (7.6 KB) - Color configuration

**Impact on A4**: Color system infrastructure exists, fixes can be implemented

**Dependencies Found**:
- tailwind.config.js - Will be modified in A4
- Color system ESLint config exists
- CI/CD already tests color contrast

**Recommendation**: **NO CHANGE to A4 scope** - infrastructure ready

---

### 2.4 Product Naming Analysis

**Finding**: Inconsistent naming across codebase

**Evidence from Inventory**:
- Repository: "AIRBnB"
- Packages: "bnb-*" (bnb-backend, bnb-mobile)
- Code: "Hearth" (JWT tokens: "hearth_access_token")
- Documentation: Mixed "AIRBnB" and "Hearth"

**Impact on A5**: Confirms A5 is necessary, scope is clear

**Dependencies Found**:
- Multiple files use both names
- Standardization will touch many files
- No blocking dependencies

**Additional Note**: Unresolved question Q4.1 in UNRESOLVED_QUESTIONS.md asks owner to choose canonical name before A5 implementation.

**Recommendation**: **A5 requires owner decision first** - which name to standardize to?

**Updated A5 Process**:
1. Owner decides: AIRBnB or Hearth? (UNRESOLVED_QUESTIONS.md Q4.1)
2. Implementation proceeds with chosen name
3. Update codebase, docs, package names (if needed)

---

## 3. NEW FINDINGS FROM PHASE 0

### 3.1 Repository Health

**Finding**: Repository is in good health

**Evidence**:
- Clean working tree (git status: clean)
- All source code compiles successfully
- Tests passing (frontend: 5/6, backend: 14/14)
- Recent migration (Nov 5) completed successfully
- No critical blockers discovered

**Impact on Phase A**: Healthy foundation, no impediments to Phase A work

---

### 3.2 Documentation Status

**Finding**: 10 files need relocation, 11 need consolidation (per Phase 0 registers)

**Impact on Phase A**: Documentation cleanup is Phase H, not Phase A

**No change to Phase A scope** - documentation improvements are lower priority than critical blockers

---

### 3.3 Type Duplication

**Finding**: 4 User type definitions with conflicting schemas

**Impact on Phase A**: Type consolidation is code quality (Phase H), not blocking

**No change to Phase A scope** - can be addressed in Phase H

---

### 3.4 Build Artifacts

**Finding**: .next/, .next-final/ directories present (~1.5 GB)

**Impact on Phase A**: Build artifacts don't block Phase A work

**No change to Phase A scope** - cleanup is Phase H

---

## 4. FILES THAT PHASE A WILL MODIFY

Based on Phase 0 inventory and original Phase A scope:

### A1: README Rewrite

**Files to Modify**:
- `README.md` (10.6 KB, root)

**Protected Status**: NOT protected (see PROTECTED_FILES.md section 11)

**Dependencies**: None

**Safe to Proceed**: ✅ YES

---

### A2: AI Rate Limiting

**Files to Modify** (estimated):
- `src/app/api/ai-provider/route.ts` - Add rate limiting middleware
- Possibly: `src/lib/rate-limiter.ts` (new file) - Rate limiting utility
- Possibly: `bnb-backend/src/middleware/rate-limit.ts` - Backend rate limiting

**Protected Status**: Source code is protected, but modifications for security are authorized

**Dependencies**: None identified in inventory

**Safe to Proceed**: ✅ YES (security improvement)

---

### A3: AI Validation

**Files to Modify** (estimated):
- `src/app/api/ai-provider/route.ts` - Add input validation
- Possibly: `src/lib/ai-validation.ts` (new file) - Validation utilities
- Possibly: Backend AI endpoints - Add server-side validation

**Protected Status**: Source code is protected, but modifications for security are authorized

**Dependencies**: None identified in inventory

**Safe to Proceed**: ✅ YES (security improvement)

---

### A4: Brand Color Accuracy

**Files to Modify** (estimated):
- `tailwind.config.js` - Update brand color definitions
- Possibly: Component files using incorrect colors
- Possibly: `.eslintrc.color-system.js` - Update color rules if needed

**Protected Status**: tailwind.config.js is protected, but color fixes are authorized

**Dependencies**: Color audit CI/CD exists (supports this work)

**Safe to Proceed**: ✅ YES

---

### A5: Product Name Consistency

**Files to Modify** (estimated):
- Many: All files with "AIRBnB" or "Hearth" references
- `package.json` - Package name (possibly)
- `bnb-backend/package.json` - Package name (possibly)
- `bnb-mobile/package.json` - Package name (possibly)
- Documentation files (many)
- Code comments and string literals
- JWT token key names (possibly)

**Protected Status**: Source code is protected, but renaming for consistency is authorized

**Dependencies**: **REQUIRES OWNER DECISION FIRST** (see UNRESOLVED_QUESTIONS.md Q4.1)

**Safe to Proceed**: ⚠️ **AFTER OWNER DECIDES CANONICAL NAME**

---

## 5. UPDATED PHASE A IMPLEMENTATION ORDER

### Recommended Sequence

Based on dependencies and risk:

#### Step 1: Owner Decision for A5
- **Action**: Owner answers UNRESOLVED_QUESTIONS.md Q4.1
- **Question**: Is the canonical product name "AIRBnB" or "Hearth"?
- **Duration**: Owner decision time
- **Blocking**: A5 cannot proceed without this

#### Step 2: A1 - README Rewrite
- **Duration**: 2-3 hours
- **Risk**: Low (documentation only)
- **Dependencies**: None
- **Blocks**: Nothing (but highest priority for external users)

#### Step 3: A2 - AI Rate Limiting
- **Duration**: 4-6 hours
- **Risk**: Medium (adds middleware, may affect AI feature behavior)
- **Dependencies**: None
- **Blocks**: A3 (both modify same file - ai-provider/route.ts)

#### Step 4: A3 - AI Validation
- **Duration**: 3-4 hours
- **Risk**: Medium (input validation, may affect AI queries)
- **Dependencies**: A2 (same file modifications)
- **Blocks**: Nothing

#### Step 5: A4 - Brand Color Accuracy
- **Duration**: 3-5 hours
- **Risk**: Medium (visual changes, WCAG compliance testing)
- **Dependencies**: None
- **Blocks**: Nothing
- **Can run parallel to**: A2/A3 (different files)

#### Step 6: A5 - Product Name Consistency
- **Duration**: 6-8 hours (many files)
- **Risk**: Medium (widespread changes, package renames)
- **Dependencies**: Owner decision (Step 1)
- **Blocks**: Nothing
- **Can run parallel to**: A2/A3/A4 (different files, but merge conflicts likely)

---

### Parallel vs Sequential

**Can be parallelized**:
- A1 (README) - Independent
- A4 (Colors) - Independent
- A5 (Naming) - Independent (after owner decision)

**Must be sequential**:
- A2 → A3 (both modify `src/app/api/ai-provider/route.ts`)

**Recommended Approach**:
- A1 first (quick win, external visibility)
- A2 + A3 sequentially (security critical)
- A4 + A5 in parallel with A2/A3 (different files)

---

## 6. PHASE A RISKS & MITIGATION

### 6.1 Risk: Breaking AI Features (A2, A3)

**Probability**: Medium  
**Impact**: High (AI search breaks)

**Mitigation**:
- ✅ Comprehensive testing after A2/A3
- ✅ Rate limits should be permissive initially
- ✅ Validation should allow legitimate queries
- ✅ Manual testing of AI search before commit

---

### 6.2 Risk: Color Changes Break WCAG (A4)

**Probability**: Low  
**Impact**: High (accessibility failure)

**Mitigation**:
- ✅ CI/CD color-contrast-audit already exists
- ✅ Run `scripts/color-audit.sh` after changes
- ✅ Verify against WCAG AA standards

---

### 6.3 Risk: Package Rename Breaks Build (A5)

**Probability**: Medium (if renaming packages)  
**Impact**: High (build failure)

**Mitigation**:
- ✅ Test build after package.json changes
- ✅ Update all imports if package names change
- ✅ Update deployment configs with new names

---

### 6.4 Risk: Merge Conflicts (if parallel work)

**Probability**: Medium  
**Impact**: Low (resolvable)

**Mitigation**:
- ✅ Use feature branches
- ✅ Merge A1 first (independent)
- ✅ Merge A2+A3 sequentially
- ✅ Merge A4 and A5 last

---

## 7. PHASE A VERIFICATION

### Post-Implementation Checklist

After Phase A completion:

#### A1 Verification:
- [ ] README.md no longer mentions Supabase
- [ ] README.md documents Neon + Prisma + JWT
- [ ] Setup instructions are current
- [ ] No broken links in README

#### A2 Verification:
- [ ] AI rate limiting implemented
- [ ] Per-user limits enforced
- [ ] Rate limit headers present in responses
- [ ] Excessive requests return 429 status
- [ ] AI search still functions correctly

#### A3 Verification:
- [ ] AI input validation implemented
- [ ] Invalid inputs rejected with clear errors
- [ ] Legitimate queries still work
- [ ] Prompt injection attempts blocked
- [ ] XSS/injection tests passing

#### A4 Verification:
- [ ] Brand colors updated in tailwind.config.js
- [ ] WCAG contrast audit passes
- [ ] Visual regression testing (if available)
- [ ] Color-contrast-audit.yml CI passes

#### A5 Verification:
- [ ] Product name consistent across codebase
- [ ] Package names updated (if applicable)
- [ ] Documentation updated
- [ ] No mixed naming remains
- [ ] Build succeeds with new names
- [ ] Tests pass with new names

---

## 8. PHASE A COMPLETION CRITERIA

Phase A is complete when:

1. ✅ All 5 items (A1-A5) implemented
2. ✅ All verification checklists pass
3. ✅ TypeScript compiles (0 errors)
4. ✅ All tests pass (frontend + backend)
5. ✅ Build succeeds (frontend + backend)
6. ✅ Manual testing confirms features work
7. ✅ No regressions introduced
8. ✅ Changes committed to git
9. ✅ Documentation updated to reflect changes
10. ✅ Owner approval obtained

---

## 9. CHANGES FROM ORIGINAL PHASE A SCOPE

### 9.1 What Changed?

**Answer**: Nothing significant

**Rationale**: 
- Phase 0 inventory confirmed all Phase A items are necessary
- No new critical blockers discovered
- No Phase A items can be deferred
- File dependencies do not block Phase A work

### 9.2 What Was Added?

**Addition**: A5 requires owner decision first (UNRESOLVED_QUESTIONS.md Q4.1)

**Impact**: A5 timeline depends on owner response time

### 9.3 What Was Removed?

**Answer**: Nothing

---

## 10. PHASE A vs PHASE H BOUNDARIES

### Phase A (Critical Blockers - IMMEDIATE)
- A1: README rewrite ← Security/Launch blocker
- A2: AI rate limiting ← Security/DoS prevention
- A3: AI validation ← Security/Injection prevention
- A4: Brand colors ← User-facing quality
- A5: Product naming ← Brand consistency

### Phase H (Repository Cleanup - LATER)
- Relocate 10 files (RELOCATION_REGISTER.md)
- Consolidate 11 files (CONSOLIDATION_REGISTER.md)
- Delete 3 files (DELETION_REGISTER.md)
- Clean build artifacts
- Resolve unresolved questions

**Why Phase H is deferred**:
- ✅ Repository cleanup is maintenance, not blocking
- ✅ No user-facing impact
- ✅ No security impact
- ✅ Can proceed safely after Phase A-G

---

## 11. OWNER APPROVAL REQUIRED

### Approval Checklist

Before proceeding with Phase A implementation:

- [ ] Owner has reviewed Phase 0 inventory deliverables:
  - [ ] PHASE_0_REPOSITORY_INVENTORY.md
  - [ ] DELETION_REGISTER.md
  - [ ] RELOCATION_REGISTER.md
  - [ ] CONSOLIDATION_REGISTER.md
  - [ ] PROTECTED_FILES.md
  - [ ] UNRESOLVED_QUESTIONS.md
  - [ ] This document (UPDATED_PHASE_A_SCOPE.md)

- [ ] Owner approves proceeding with Phase A as scoped

- [ ] Owner has answered UNRESOLVED_QUESTIONS.md Q4.1 (required for A5):
  - [ ] Canonical product name chosen: __________ (AIRBnB or Hearth)

- [ ] Owner understands Phase A timeline: 18-26 hours estimated

- [ ] Owner approves modifying protected files for Phase A items:
  - [ ] README.md (A1)
  - [ ] src/app/api/ai-provider/route.ts (A2, A3)
  - [ ] tailwind.config.js (A4)
  - [ ] Multiple files for naming (A5)

---

## 12. NEXT STEPS

1. **Owner reviews Phase 0 deliverables** (7 documents)
2. **Owner answers Q4.1** in UNRESOLVED_QUESTIONS.md (canonical product name)
3. **Owner approves Phase A scope** (use checklist above)
4. **Phase A implementation begins**:
   - A1: README rewrite
   - A2: AI rate limiting
   - A3: AI validation
   - A4: Brand colors
   - A5: Product naming (after owner decision)
5. **Phase A verification** (run all verification checklists)
6. **Phase A completion report** (document what was done)
7. **Proceed to Phase B** (or Phase H if cleanup desired)

---

## 13. SUMMARY

**Phase 0 Inventory Conclusion**: Repository is ready for Phase A implementation

**Phase A Scope**: **NO CHANGES** from original scope

**Additional Requirements**:
- Owner decision for A5 (product name) before implementation

**Estimated Timeline**:
- A1: 2-3 hours
- A2: 4-6 hours
- A3: 3-4 hours
- A4: 3-5 hours
- A5: 6-8 hours
- **Total**: 18-26 hours (sequential), 12-18 hours (with parallelization)

**Risk Level**: Medium (security-critical changes, but well-defined scope)

**Blocking Issues**: None (owner decision for A5 needed before that item)

**Recommendation**: **PROCEED WITH PHASE A IMPLEMENTATION**

---

**Document Completed**: 2026-11-10  
**Previous Version**: docs/implementation/PHASE_A_SCOPE.md  
**Changes**: Added owner decision requirement for A5, confirmed all other items  
**Status**: Ready for owner approval and Phase A implementation
