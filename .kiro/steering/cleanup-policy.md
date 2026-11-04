---
name: Project Cleanup Policy
description: Automatic cleanup of redundant, obsolete, and duplicate files
inclusion: auto
---

# Project Cleanup Policy

## Always Apply This Rule

**This policy applies to ALL projects (new, existing, upcoming) and ALL tech stacks.**

## Automatic Cleanup Requirements

When working on any project, proactively identify and remove:

### 1. Redundant Files
- Duplicate configuration files (e.g., multiple jest.config files)
- Old backup files (e.g., `file-old.ts`, `middleware-backup.js`)
- Temporary files (e.g., `temp.txt`, `scratch.ts`, `test.css`)
- Generated files that should be gitignored (e.g., build outputs)

### 2. Obsolete Migration Files
- Old database migration folders after migration is complete
- Migration workspace directories
- Audit files and reports after completion
- Old design documents that are no longer relevant

### 3. Duplicate Tool Configurations
- Multiple IDE configuration folders (.claude, .windsurf, .cursor when only one is used)
- Duplicate skill/agent configurations
- Old deployment configurations

### 4. Legacy Dependencies
- Old package manager files (e.g., `yarn.lock` when using npm)
- Unused dependency folders
- Old build output directories

### 5. Sensitive/Test Files
- Test files with hardcoded credentials
- Seed scripts with real email addresses
- Any file containing actual passwords or API keys

### 6. Documentation Redundancy
- Outdated README files
- Old architecture documents superseded by new ones
- Duplicate documentation in multiple formats

## Cleanup Process

1. **Scan** - When starting work, scan for redundant files
2. **Identify** - List files that should be removed
3. **Verify** - Ensure no active dependencies
4. **Delete** - Remove files and commit changes
5. **Document** - Note major cleanups in commit messages

## What NOT to Delete

- Active configuration files in use
- .env.example templates
- README files in active use
- Files referenced by build systems
- Version-controlled documentation
- License files
- Active test suites

## Security Priority

**NEVER commit:**
- Real credentials
- Actual email addresses from production/test databases
- API keys or tokens
- Database connection strings with real passwords
- User data or PII

Keep these files local and add to .gitignore immediately.

## Commit Practice

When cleaning up:
```bash
git add [safe-files-only]
git commit -m "Remove redundant files: [list categories]"
```

Always review what's being committed to ensure no sensitive data included.

## Apply This Policy

- ✅ On every new project setup
- ✅ After completing migrations
- ✅ During refactoring work
- ✅ Before major commits
- ✅ When switching tech stacks
- ✅ Periodically during development (monthly)

This is a standing rule that applies automatically across all work.
