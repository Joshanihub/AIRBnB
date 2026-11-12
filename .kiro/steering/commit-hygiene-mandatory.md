---
inclusion: auto
name: GitHub Commit Hygiene
description: Mandatory commit hygiene rules that must be enforced before every Git commit in all sessions and workflows
---

# Mandatory GitHub Commit Hygiene — Apply Before Every Commit

**CRITICAL: This rule applies to ALL sessions, ALL workflows, ALL agents, and ALL commits without exception.**

Before creating any Git commit, perform a complete audit of **all new, modified, generated, and untracked files**.

**Never commit redundant, temporary, unnecessary, or clutter files.** This applies to every file type, including but not limited to:

- Test files that are obsolete, duplicated, temporary, or have no ongoing value.
- Markdown (`.md`) documentation, reports, plans, summaries, and audit files.
- Text (`.txt`) files, logs, scratch notes, and temporary outputs.
- Generated test reports, coverage outputs, snapshots, fixtures, and test artifacts.
- Build outputs, caches, temporary directories, backups, and duplicate configurations.
- Any other files created during implementation that do not belong in the maintained project.

## Required Procedure

1. **Inspect `git status`** and identify every changed, untracked, and newly created file.

2. **Classify questionable files** as:
   - **KEEP:** Necessary implementation, useful tests, required documentation, or valuable future-use material.
   - **RELOCATE:** Useful files stored in the wrong location.
   - **CONSOLIDATE:** Duplicated or overlapping files whose useful content should be preserved in one maintained location.
   - **REMOVE:** Redundant, obsolete, temporary, generated, or genuinely unnecessary files.

3. **Check dependencies** before excluding or removing:
   - Imports and references in code
   - Package scripts (package.json)
   - CI workflows (.github/workflows/)
   - Build configurations
   - Deployment requirements
   - Future maintenance value

4. **Preserve valuable work**:
   - Useful tests
   - Technical documentation
   - Implementation decisions
   - Legitimate future specifications
   - Do NOT delete files simply because they are new or currently unused

5. **Ensure `.gitignore` coverage**:
   - Generated artifacts should be covered by `.gitignore`
   - Local-only files should be excluded automatically

6. **Review staged changes**:
   - Use `git diff --cached` to verify staged files
   - Check that no unrelated files, secrets, credentials, or unnecessary artifacts are included

7. **Provide audit report**:
   - Exact list of files proposed for the commit
   - Classification of all excluded files with reasons
   - Confirmation that all checks passed

## Strict Commit Rules

- ✅ Commit only files that genuinely belong in the maintained repository
- ❌ Never stage everything blindly with `git add .` without reviewing the resulting file list
- ❌ Never commit temporary agent-generated documentation or reports merely because they were created during the task
- ❌ Never sacrifice useful tests or documentation just to reduce repository size
- ❌ Never delete or discard valuable work without checking its purpose and dependencies
- ❌ Do not commit until the user explicitly authorizes the commit

## Temporary Agent-Generated Files (Usually REMOVE)

These file categories are typically temporary and should NOT be committed unless explicitly required for project maintenance:

### Documentation Files
- Audit reports (e.g., `docs/audit/*.md`)
- Implementation plans and summaries (e.g., `docs/implementation/*.md`)
- Phase reports, gate summaries, clarifications
- Workflow progress documents
- Agent analysis and findings reports
- Investigation summaries
- Baseline verification reports (unless they become permanent project docs)

### Test Artifacts
- Test output files
- Coverage reports (unless part of CI/CD)
- Screenshot comparisons from failed tests
- Temporary test fixtures

### Generated Files
- Build outputs in `/dist`, `/build`, `.next/`
- Cache files (`.cache/`, `*.tsbuildinfo`)
- Compiled TypeScript output
- Bundle analysis reports

### Scratch Files
- TODO lists created during development
- Temporary notes and scratchpads
- Debug logs
- Performance profiling outputs

## Exception: Permanent Documentation

Commit documentation files ONLY when they serve as:
- **Permanent project documentation** (e.g., main README.md, API docs, architecture guides)
- **Required for onboarding** new team members
- **Referenced by CI/CD** or deployment processes
- **Part of the maintained codebase** (not temporary analysis)

When in doubt: **DO NOT COMMIT** the documentation file. Ask the user first.

## Workflow Integration

**For workflow agents (wf-coder, wf-planner, etc.):**
- Apply this procedure before ANY `git commit` command
- Report the full file audit to the workflow step output
- Wait for explicit approval if uncertain about any files
- Include commit hygiene verification in step completion reports

**For review agents (wf-code-reviewer):**
- Verify commit hygiene compliance in your review
- Flag any unnecessary files that were staged
- Mark as BLOCKING if temporary files are included in the commit

**For orchestrator sessions:**
- Monitor workflow commit notifications
- Intervene if commit hygiene is violated
- Enforce rollback of commits that include unnecessary files

## Enforcement

This is a **MANDATORY** procedure for every future commit, not a one-time cleanup exercise.

**Consequences of violation:**
1. Commit must be reverted
2. Files must be properly classified
3. Commit must be recreated with only necessary files
4. Investigation into why the rule was not followed

## Example: Good vs. Bad Commits

### ❌ BAD COMMIT (Violates hygiene)
```
git add .
git commit -m "feat: implement feature X"

Files committed:
- src/feature-x.ts ✅ (implementation)
- src/feature-x.test.ts ✅ (tests)
- docs/implementation/PHASE_X_PLAN.md ❌ (temporary)
- docs/implementation/BASELINE.md ❌ (temporary)
- docs/audit/FINDINGS.md ❌ (temporary)
- .next/cache/webpack/ ❌ (build cache)
```

### ✅ GOOD COMMIT (Follows hygiene)
```
# Review all changes
git status

# Classify files
# KEEP: src/feature-x.ts, src/feature-x.test.ts, README.md
# REMOVE: docs/implementation/*.md (temporary), docs/audit/*.md (temporary)

# Stage only necessary files
git add src/feature-x.ts
git add src/feature-x.test.ts
git add README.md

# Review staged changes
git diff --cached

# Commit with explicit file list
git commit -m "feat: implement feature X"

Files committed:
- src/feature-x.ts ✅ (implementation)
- src/feature-x.test.ts ✅ (tests)
- README.md ✅ (updated docs)
```

## Current Violation Example

**Commit c9669d7 violated this rule:**
- ❌ Committed 11 `docs/audit/*.md` files (temporary forensic analysis)
- ❌ Committed 14 `docs/implementation/*.md` files (temporary Phase 0 workflow docs)
- ✅ Should have ONLY committed: README.md, source code, tests, config files

**Required remediation:**
1. Revert the commit
2. Remove temporary .md files from staging
3. Recreate commit with ONLY implementation files
4. Ensure this rule is followed in all future commits

---

**This steering file is automatically included in all sessions and workflows.**
**All agents must comply with these rules before making any Git commits.**
