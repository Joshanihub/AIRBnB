# Phase 0: Relocation Register

**Date**: 2026-11-10  
**Purpose**: Files that are useful but incorrectly located  
**Protocol**: Preserve all content, improve organization

---

## RELOCATION PHILOSOPHY

Files are relocated (not deleted) when:

1. ✅ Content has value and should be preserved
2. ✅ Current location violates project structure conventions
3. ✅ Moving improves discoverability and maintainability
4. ✅ References can be safely updated

---

## SUMMARY

| Category | Count | From | To |
|----------|-------|------|-----|
| Migration Reports | 5 | Root | docs/implementation/archive/ |
| Test Evidence | 1 | Root | docs/implementation/archive/ |
| Audit Files | 1 | Root | docs/audit/ |
| Test Scripts | 2 | Root | scripts/testing/ |
| Manual Tests | 1 | Root | docs/testing/ |
| **Total** | **10** | Root directory | Organized locations |

---

## 1. MIGRATION REPORTS (5 files)

### Context

These files document the completed Supabase → Neon/JWT migration (Nov 4-5, 2026). They contain valuable historical information and audit trails that must be preserved but don't belong in root directory.

---

### 1.1 SUPABASE_REMOVAL_COMPLETE.md

**Current Location**: `SUPABASE_REMOVAL_COMPLETE.md`  
**Proposed Location**: `docs/implementation/archive/SUPABASE_REMOVAL_COMPLETE.md`  
**Size**: 9.7 KB  
**Last Modified**: Nov 5, 2026 15:28

**Content Summary**:
- Complete Supabase removal implementation report
- Lists 7 files fixed (removed Supabase imports)
- Build and TypeScript verification results
- Test execution evidence
- Historical record of critical migration work

**References Found**:
```bash
$ grep -r "SUPABASE_REMOVAL_COMPLETE" docs/
docs/audit/07_repo_hygiene.md: ✅ `SUPABASE_REMOVAL_COMPLETE.md` — **KEEP** (historical record)
docs/audit/03_implementation_matrix.md: 6. `SUPABASE_REMOVAL_COMPLETE.md` — Supabase removal report
PHASE1_PRODUCTION_READINESS_BASELINE.md: **Details**: See `SUPABASE_REMOVAL_COMPLETE.md`
VERIFICATION_REPORT.md: Refs: SUPABASE_REMOVAL_COMPLETE.md
```

**References to Update**:
1. `docs/audit/07_repo_hygiene.md` - Update path reference
2. `docs/audit/03_implementation_matrix.md` - Update path reference
3. `PHASE1_PRODUCTION_READINESS_BASELINE.md` - Will also be relocated, update cross-reference
4. `VERIFICATION_REPORT.md` - Will also be relocated, update cross-reference

**Reason for Relocation**: 
- Historical migration documentation belongs in implementation archive
- Root directory should contain only active documentation
- Preserves audit trail in appropriate location

**Risk**: Low - only internal documentation cross-references need updating

---

### 1.2 VERIFICATION_REPORT.md

**Current Location**: `VERIFICATION_REPORT.md`  
**Proposed Location**: `docs/implementation/archive/VERIFICATION_REPORT.md`  
**Size**: 8.8 KB  
**Last Modified**: Nov 5, 2026 15:47

**Content Summary**:
- Supabase removal and auth migration verification
- Test results (web vitest, backend integration, TypeScript compilation)
- Build verification
- Security verification
- Production deployment status

**References Found**:
```bash
$ grep -r "VERIFICATION_REPORT" docs/
docs/audit/07_repo_hygiene.md: VERIFICATION_REPORT.md # ⚠️ Nov 5 (Supabase removal report)
docs/audit/03_implementation_matrix.md: 7. `VERIFICATION_REPORT.md` — Verification report
```

**References to Update**:
1. `docs/audit/07_repo_hygiene.md` - Update path reference
2. `docs/audit/03_implementation_matrix.md` - Update path reference

**Reason for Relocation**: Migration verification document, historical record

**Risk**: Low

---

### 1.3 MIGRATION_VERIFICATION.md

**Current Location**: `MIGRATION_VERIFICATION.md`  
**Proposed Location**: `docs/implementation/archive/MIGRATION_VERIFICATION.md`  
**Size**: 7.7 KB  
**Last Modified**: Nov 5, 2026 14:35

**Content Summary**:
- Supabase migration final verification checklist
- Completed items: code migration, backend API tests
- Remaining items: web E2E testing, mobile testing
- Test procedure documentation

**References Found**:
```bash
$ grep -r "MIGRATION_VERIFICATION" docs/ *.md
PHASE1_BASELINE_REPORT.md: - Files: `MIGRATION_VERIFICATION.md`, `auth-test-report-*.txt`
docs/audit/03_implementation_matrix.md: 2. `MIGRATION_VERIFICATION.md` — Supabase → Neon migration checklist
```

**References to Update**:
1. `PHASE1_BASELINE_REPORT.md` - Will also be relocated
2. `docs/audit/03_implementation_matrix.md` - Update path reference

**Reason for Relocation**: Migration checklist, belongs in implementation archive

**Risk**: Low

---

### 1.4 PHASE1_BASELINE_REPORT.md

**Current Location**: `PHASE1_BASELINE_REPORT.md`  
**Proposed Location**: `docs/implementation/archive/PHASE1_BASELINE_REPORT.md`  
**Size**: 5.4 KB  
**Last Modified**: Nov 5, 2026 15:09

**Content Summary**:
- Phase 1 repository baseline report
- Application structure documentation
- Git status snapshot
- Evidence of Supabase → Neon migration
- Historical baseline for Phase 1 work

**References Found**:
```bash
$ grep -r "PHASE1_BASELINE_REPORT" docs/ *.md
docs/audit/03_implementation_matrix.md: 3. `PHASE1_BASELINE_REPORT.md` (215 lines) — Phase 1 baseline
PHASE1_PRODUCTION_READINESS_BASELINE.md: ?? PHASE1_BASELINE_REPORT.md
repo-audit.md: ?? PHASE1_BASELINE_REPORT.md
```

**References to Update**:
1. `docs/audit/03_implementation_matrix.md` - Update path reference
2. `PHASE1_PRODUCTION_READINESS_BASELINE.md` - Will also be relocated, update cross-reference
3. `repo-audit.md` - Will be relocated to docs/audit/

**Reason for Relocation**: Phase 1 historical baseline, archive material

**Risk**: Low

---

### 1.5 PHASE1_PRODUCTION_READINESS_BASELINE.md

**Current Location**: `PHASE1_PRODUCTION_READINESS_BASELINE.md`  
**Proposed Location**: `docs/implementation/archive/PHASE1_PRODUCTION_READINESS_BASELINE.md`  
**Size**: 10.3 KB  
**Last Modified**: Nov 5, 2026 15:30

**Content Summary**:
- Phase 1 production readiness baseline
- Supabase removal completion status
- Git status snapshot (13 modified files, 9 untracked)
- Historical record of Phase 1 entry state

**References Found**:
```bash
$ grep -r "PHASE1_PRODUCTION_READINESS_BASELINE" docs/ *.md
docs/audit/03_implementation_matrix.md: 4. `PHASE1_PRODUCTION_READINESS_BASELINE.md` — Production readiness
VERIFICATION_REPORT.md: Refs: SUPABASE_REMOVAL_COMPLETE.md, PHASE1_PRODUCTION_READINESS_BASELINE.md
```

**References to Update**:
1. `docs/audit/03_implementation_matrix.md` - Update path reference
2. `VERIFICATION_REPORT.md` - Will be relocated, update cross-reference

**Reason for Relocation**: Phase 1 baseline, historical record

**Risk**: Low

---

## 2. TEST EVIDENCE (1 file)

### 2.1 auth-test-report-20261105140318.txt

**Current Location**: `auth-test-report-20261105140318.txt`  
**Proposed Location**: `docs/implementation/archive/auth-test-report-20261105140318.txt`  
**Size**: 1.8 KB  
**Last Modified**: Nov 5, 2026 14:03

**Content Summary**:
- PowerShell test script output
- Backend API authentication tests results
- Evidence file for Nov 5 migration verification

**References Found**:
```bash
$ grep -r "auth-test-report" docs/ *.md
MIGRATION_VERIFICATION.md: **Evidence:** `auth-test-report-20261105140318.txt`
SUPABASE_REMOVAL_COMPLETE.md: | `/api/v1/auth/signup` | POST | ✅ 201 | auth-test-report-20261105140318.txt |
PHASE1_BASELINE_REPORT.md: - Files: `MIGRATION_VERIFICATION.md`, `auth-test-report-*.txt`
```

**References to Update**:
1. `MIGRATION_VERIFICATION.md` - Will be relocated, update path
2. `SUPABASE_REMOVAL_COMPLETE.md` - Will be relocated, update path
3. `PHASE1_BASELINE_REPORT.md` - Will be relocated, update path

**Reason for Relocation**: Test evidence file, belongs with migration documentation

**Risk**: None (referenced only in documents that will also be relocated)

---

## 3. AUDIT FILES (1 file)

### 3.1 repo-audit.md

**Current Location**: `repo-audit.md`  
**Proposed Location**: `docs/audit/repo-audit.md`  
**Size**: 43 KB  
**Last Modified**: Nov 5, 2026 14:56

**Content Summary**:
- Comprehensive repository audit (1132 lines)
- Git status snapshot
- File listing and analysis
- Historical audit document

**References Found**:
```bash
$ grep -r "repo-audit\.md" docs/ *.md
docs/audit/03_implementation_matrix.md: 5. `repo-audit.md` (1132 lines) — Repository audit (HUGE)
docs/audit/07_repo_hygiene.md: - Move `repo-audit.md` to `/docs/audits/`
PHASE1_PRODUCTION_READINESS_BASELINE.md: ?? repo-audit.md
```

**References to Update**:
1. `docs/audit/03_implementation_matrix.md` - Update path reference
2. `docs/audit/07_repo_hygiene.md` - Document already recommends this move
3. `PHASE1_PRODUCTION_READINESS_BASELINE.md` - Will be relocated

**Reason for Relocation**: 
- Audit document belongs in docs/audit/ with other audit files
- docs/audit/07_repo_hygiene.md explicitly recommends this move
- Improves consistency (all audit docs in one location)

**Risk**: Low

---

## 4. TEST SCRIPTS (2 files)

### 4.1 test-auth-flow.ps1

**Current Location**: `test-auth-flow.ps1`  
**Proposed Location**: `scripts/testing/test-auth-flow.ps1`  
**Size**: 6.3 KB  
**Last Modified**: Nov 5, 2026 14:03

**Content Summary**:
- PowerShell script for testing authentication flow
- Tests backend API endpoints (signup, login, profile, refresh, logout)
- Functional test automation script

**References Found**:
```bash
$ grep -r "test-auth-flow\.ps1" docs/ *.md
PHASE1_BASELINE_REPORT.md: - Test scripts: `test-auth-flow.ps1`, `final-verification.ps1`
repo-audit.md: -a--- test-auth-flow.ps1
```

**References in package.json**: None found (manual script, not npm script)

**References to Update**:
1. `PHASE1_BASELINE_REPORT.md` - Will be relocated, update path reference
2. `repo-audit.md` - Will be relocated to docs/audit/

**Reason for Relocation**:
- Operational test script belongs in scripts/ directory
- scripts/ already contains 9 other operational scripts
- Improves discoverability (all scripts in one location)

**Risk**: None (no package.json references, manual execution only)

---

### 4.2 final-verification.ps1

**Current Location**: `final-verification.ps1`  
**Proposed Location**: `scripts/testing/final-verification.ps1`  
**Size**: 3.8 KB  
**Last Modified**: Nov 5, 2026 14:07

**Content Summary**:
- PowerShell script for final migration verification
- Runs multiple verification checks
- Functional test automation script

**References Found**:
```bash
$ grep -r "final-verification\.ps1" docs/ *.md
PHASE1_BASELINE_REPORT.md: - Test scripts: `test-auth-flow.ps1`, `final-verification.ps1`
repo-audit.md: -a--- final-verification.ps1
```

**References in package.json**: None found

**References to Update**:
1. `PHASE1_BASELINE_REPORT.md` - Will be relocated, update path
2. `repo-audit.md` - Will be relocated

**Reason for Relocation**: Operational script, belongs in scripts/

**Risk**: None

---

## 5. MANUAL TEST DOCUMENTATION (1 file)

### 5.1 MANUAL_E2E_TEST.md

**Current Location**: `MANUAL_E2E_TEST.md`  
**Proposed Location**: `docs/testing/MANUAL_E2E_TEST.md`  
**Size**: 5.3 KB  
**Last Modified**: Nov 5, 2026 14:44

**Content Summary**:
- Manual E2E testing checklist
- Web application testing procedures
- User flow testing guide

**References Found**:
```bash
$ grep -r "MANUAL_E2E_TEST" docs/ *.md
docs/audit/03_implementation_matrix.md: 1. `MANUAL_E2E_TEST.md` (234 lines) — Manual testing checklist
docs/audit/00_topology.md: MANUAL_E2E_TEST.md — Manual E2E testing guide
PHASE1_BASELINE_REPORT.md: - Manual test: `MANUAL_E2E_TEST.md`
```

**References to Update**:
1. `docs/audit/03_implementation_matrix.md` - Update path
2. `docs/audit/00_topology.md` - Update path
3. `PHASE1_BASELINE_REPORT.md` - Will be relocated, update path

**Reason for Relocation**:
- Testing documentation belongs in docs/testing/ (if exists) or docs/
- Root directory should not contain documentation files
- Improves organization and discoverability

**Note**: May need to create `docs/testing/` directory

**Risk**: Low

---

## 6. DIRECTORY CREATION REQUIRED

Before relocation, create these directories if they don't exist:

```bash
# Create archive directory for historical migration docs
mkdir -p docs/implementation/archive/

# Create testing directory for manual test docs
mkdir -p docs/testing/

# Create testing scripts directory
mkdir -p scripts/testing/
```

---

## 7. RELOCATION EXECUTION PLAN

### Phase 1: Create Directories

```bash
cd c:\Dev\AIRBnB

# Create required directories
mkdir -p docs/implementation/archive
mkdir -p docs/testing
mkdir -p scripts/testing
```

---

### Phase 2: Move Migration Reports (5 files)

```bash
# Move migration reports to archive
git mv SUPABASE_REMOVAL_COMPLETE.md docs/implementation/archive/
git mv VERIFICATION_REPORT.md docs/implementation/archive/
git mv MIGRATION_VERIFICATION.md docs/implementation/archive/
git mv PHASE1_BASELINE_REPORT.md docs/implementation/archive/
git mv PHASE1_PRODUCTION_READINESS_BASELINE.md docs/implementation/archive/
```

---

### Phase 3: Move Test Evidence

```bash
# Move test evidence
git mv auth-test-report-20261105140318.txt docs/implementation/archive/
```

---

### Phase 4: Move Audit File

```bash
# Move audit to audit directory
git mv repo-audit.md docs/audit/
```

---

### Phase 5: Move Test Scripts

```bash
# Move test scripts
git mv test-auth-flow.ps1 scripts/testing/
git mv final-verification.ps1 scripts/testing/
```

---

### Phase 6: Move Manual Test Documentation

```bash
# Move manual test docs
git mv MANUAL_E2E_TEST.md docs/testing/
```

---

### Phase 7: Update Cross-References

**Files to update** (8 files):

1. `docs/audit/07_repo_hygiene.md` - Update 6 file path references
2. `docs/audit/03_implementation_matrix.md` - Update 7 file path references
3. `docs/audit/00_topology.md` - Update 2 file path references

**Search & Replace Pattern**:

```bash
# In docs/audit/ files, update references:
# Old: SUPABASE_REMOVAL_COMPLETE.md
# New: ../implementation/archive/SUPABASE_REMOVAL_COMPLETE.md

# Old: MIGRATION_VERIFICATION.md
# New: ../implementation/archive/MIGRATION_VERIFICATION.md

# Old: PHASE1_BASELINE_REPORT.md
# New: ../implementation/archive/PHASE1_BASELINE_REPORT.md

# Old: PHASE1_PRODUCTION_READINESS_BASELINE.md
# New: ../implementation/archive/PHASE1_PRODUCTION_READINESS_BASELINE.md

# Old: VERIFICATION_REPORT.md
# New: ../implementation/archive/VERIFICATION_REPORT.md

# Old: repo-audit.md
# New: repo-audit.md (same directory)

# Old: MANUAL_E2E_TEST.md
# New: ../testing/MANUAL_E2E_TEST.md
```

**Internal references** (files reference each other):

Within relocated files, update cross-references:
- `VERIFICATION_REPORT.md` → Update reference to `SUPABASE_REMOVAL_COMPLETE.md`
- `MIGRATION_VERIFICATION.md` → Update reference to `auth-test-report-*.txt`
- `SUPABASE_REMOVAL_COMPLETE.md` → Update reference to `auth-test-report-*.txt`

---

### Phase 8: Commit Changes

```bash
# Single atomic commit for all relocations
git commit -m "chore: reorganize root directory - move 10 files to appropriate locations

- Move 5 migration reports to docs/implementation/archive/
- Move test evidence to docs/implementation/archive/
- Move repo-audit.md to docs/audit/
- Move 2 test scripts to scripts/testing/
- Move manual test doc to docs/testing/
- Update all cross-references in documentation

All files preserved, only locations changed for better organization."
```

---

## 8. VERIFICATION AFTER RELOCATION

### 8.1 Verify Files Moved

```bash
# Verify source locations empty
ls -la | grep -E "SUPABASE|VERIFICATION|MIGRATION|PHASE1|auth-test|repo-audit|test-auth|final-verification|MANUAL_E2E"
# Expected: No matches

# Verify destination locations populated
ls docs/implementation/archive/
ls docs/audit/repo-audit.md
ls docs/testing/
ls scripts/testing/
```

---

### 8.2 Verify Cross-References

```bash
# Check for broken links in audit docs
grep -r "SUPABASE_REMOVAL_COMPLETE.md" docs/audit/
grep -r "MIGRATION_VERIFICATION.md" docs/audit/
grep -r "PHASE1_BASELINE_REPORT.md" docs/audit/
# Expected: All references use ../implementation/archive/ paths
```

---

### 8.3 Verify Build Unchanged

```bash
# Relocation should not affect build
npm run build
npm run type-check
# Expected: Success
```

---

## 9. ROLLBACK PLAN

If relocation causes unexpected issues:

```bash
# Revert the commit
git revert HEAD

# Or restore from previous commit
git reset --hard HEAD~1
```

**Note**: Rollback is low-risk since all files are only moved, not modified.

---

## 10. IMPACT ANALYSIS

### 10.1 Build System Impact

**Impact**: None  
**Reason**: No source code files moved, only documentation

---

### 10.2 CI/CD Impact

**Impact**: None  
**Reason**: No CI/CD workflows reference these files

**Verification**:
```bash
$ grep -r "SUPABASE_REMOVAL_COMPLETE\|MIGRATION_VERIFICATION\|test-auth-flow\|final-verification\|MANUAL_E2E" .github/workflows/
# Result: No matches found ✅
```

---

### 10.3 Developer Experience Impact

**Impact**: Positive ✅  
**Before**: 10 files cluttering root directory  
**After**: Organized in appropriate subdirectories  
**Improvement**: Easier to find relevant documentation

---

### 10.4 Link Integrity Impact

**Impact**: Requires attention ⚠️  
**Action Required**: Update cross-references in 3 docs/audit/ files  
**Risk**: Low (documentation only, no runtime impact)

---

## 11. BENEFITS OF RELOCATION

### 11.1 Improved Organization

- **Before**: Root directory has 40 files, 8 are historical reports
- **After**: Root directory reduced to 32 files, all active/config
- **Benefit**: Cleaner project root, easier navigation

---

### 11.2 Better Discoverability

- **Migration docs**: Archived in `docs/implementation/archive/` with other implementation history
- **Test scripts**: In `scripts/testing/` with other scripts
- **Manual tests**: In `docs/testing/` (new directory for all test documentation)
- **Audits**: All audit files in `docs/audit/`

---

### 11.3 Preservation of History

- **All files preserved**: Zero data loss
- **Audit trail intact**: Historical migration docs archived appropriately
- **References maintained**: Cross-references updated to new locations

---

## 12. OWNER APPROVAL CHECKLIST

Before executing relocation:

- [ ] Review destination directory structure
- [ ] Approve creation of new directories (archive/, testing/)
- [ ] Confirm all 10 files should be relocated
- [ ] Approve cross-reference update strategy
- [ ] Authorize git commit with relocated files

---

## 13. EXECUTION TIMELINE

**Estimated Time**: 30-45 minutes

1. Create directories (2 min)
2. Move 10 files via git mv (5 min)
3. Update cross-references in 3 docs/audit/ files (15-20 min)
4. Update internal cross-references in relocated files (10 min)
5. Verify and commit (5 min)

---

## 14. SUCCESS CRITERIA

Relocation is successful when:

- [x] All 10 files moved to new locations
- [x] All cross-references updated in docs/audit/
- [x] All internal cross-references updated
- [x] Git history preserved (git mv maintains history)
- [x] Build still succeeds
- [x] No broken documentation links

---

**Register Completed**: 2026-11-10  
**Files to Relocate**: 10  
**New Directories**: 2 (archive/, testing/)  
**Cross-References to Update**: 8 files  
**Risk Level**: Low  
**Benefit Level**: High
