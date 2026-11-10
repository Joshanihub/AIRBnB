# PHASE A: CRITICAL BLOCKERS — DETAILED SCOPE

**Document Date**: 2026-10-31 (Post-Gate 0)  
**Owner Decisions**: Brand color (#FF5A1F), Product name (Hearth)  
**Status**: Awaiting final approval  
**Estimated Duration**: 12-20 hours (1.5-2.5 days)

---

## CORRECTIONS TO GATE 0 REPORT

### Timeline Clarification
**Gate 0 Anomaly**: Audit baseline dated 2026-11-05 (future) vs current date 2026-10-31 (past)

**Corrected Interpretation**:  
All 20 commits in git log are treated as "recent work" without claiming a specific "since Nov 5" delta, as the chronology cannot be definitively established from the available evidence.

### Git Working Tree Status
**Gate 0 Claim**: "Clean except untracked docs/audit/ directory"

**Corrected Status**:
```
?? docs/audit/ (10 files)
?? docs/implementation/GATE_0_SUMMARY.md
?? docs/implementation/IMPLEMENTATION_STATUS.md
?? docs/implementation/OWNER_ACTION_REQUIRED.md
```

**Total**: 13 untracked files created during Gate 0 interrogation session.

---

## TASK 1: README.md REWRITE

### Current State Evidence
**File**: `c:\Dev\AIRBnB\README.md` (164 lines)

**Stale Claims** (verified by reading file):
1. Line 3: "BNB is now Supabase-first"
2. Line 3: "Supabase Auth and Supabase Postgres are the source of truth"
3. Line 7: "Web uses `@supabase/ssr` and `@supabase/supabase-js`"
4. Line 8: "Mobile uses `@supabase/supabase-js` with Expo SecureStore"
5. Line 9: "Backend uses a single Supabase service-role client"
6. Line 10: "Legacy ORM runtime access... were removed" (FALSE: Prisma ORM is NOW active!)
7. Line 49: Migration file `bnb-backend/supabase/migrations/20260602120000_supabase_only_roles_rls.sql` (doesn't exist)
8. Line 63-69: Test users with `SUPABASE_TEST_USER_PASSWORD` env var
9. Line 80: `npm run supabase:db:push` (doesn't exist)
10. Line 85: `cd bnb-backend && npm run seed:dev-users` (doesn't exist)
11. Line 90: `npm run supabase:rls:check` (doesn't exist)
12. Line 95: `npm run stack:check` (doesn't exist)

### Actual Architecture (Evidence-Based)
**From Git History** (commit 4502467):
- Supabase removed Nov 5 2026
- JWT authentication implemented (commit 4e476d4)
- Prisma ORM active (7.10.1, @prisma/adapter-neon)
- 19-table schema (single migration file)

**From Package Manifests**:
- Backend: Express 4.22.3, Prisma 7.10.1, bcrypt 6.0.0, jsonwebtoken 9.0.3
- Database: Neon PostgreSQL via @neondatabase/serverless 1.2.0
- Frontend: Next.js 16.4.5, React 19.2.6

**From Audit Reports**:
- RBAC middleware: requireAuth, requireRole, requirePermission
- 23 backend services, 132 frontend components
- Test coverage: <5% (1 backend test, 1 frontend test, 6 E2E auth tests)

### Implementation Plan

#### 1.1 Read Current README Completely
- [x] Already read (verified stale)

#### 1.2 Read Package Scripts (Actual Commands)
**Commands to verify**:
```bash
# Root package.json scripts
npm run dev
npm run build
npm run type-check

# Backend package.json scripts
cd bnb-backend && npm run dev
cd bnb-backend && npm run build
cd bnb-backend && npm test
```

#### 1.3 Write New README.md
**Sections** (preserve accurate information, rewrite stale sections):
1. **Title & Description** — "Hearth Platform" (not BNB)
2. **Current Architecture** — JWT + Prisma + Neon (remove Supabase)
3. **Tech Stack** — Next.js 16, React 19, Express 4, Prisma 7
4. **Backend Scope** — List actual endpoints (not tombstones)
5. **Authentication** — JWT-based, bcrypt passwords, RBAC
6. **Roles** — CLIENT, HOST, ADMIN, STAFF, GATEKEEPER, SUPER_ADMIN (keep if accurate)
7. **Test Users** — Document actual test user creation (if exists)
8. **Main Commands** — Only commands that actually work
9. **Development Setup** — Accurate install + env var instructions
10. **Database** — Prisma migrations, Neon connection
11. **Testing** — Current test coverage status (honest: <5%)
12. **Deployment** — Vercel (if configured)

#### 1.4 Verification
- [ ] Run `npm run type-check` (frontend)
- [ ] Run `cd bnb-backend && npm run build` (backend)
- [ ] Verify all documented commands actually exist in package.json
- [ ] Compare against audit findings to ensure accuracy

### Files Modified
- `c:\Dev\AIRBnB\README.md` (complete rewrite, ~150-200 lines)

### Preservation Requirements
✅ **DO NOT CHANGE**:
- Package.json files (no version bumps, no script additions)
- Source code (this is documentation-only)
- Database schema
- Any working implementations

### Regression Prevention
- Read package.json before documenting commands
- Test commands in dry-run mode where possible
- Cross-reference audit reports for accuracy

**Estimated Time**: 3-4 hours

---

## TASK 2: AI RATE LIMITING

### Current State Evidence

**AI Service Exists**: `bnb-backend/src/services/ai.service.ts` (355 lines)

**AI Functions Exposed**:
1. `parseSearchQuery(query)` — Natural language search
2. `generatePricingSuggestion(roomData)` — Pricing optimization
3. `analyzeReviewSentiment(comment)` — Sentiment analysis
4. `analyzeListingForTips(listing)` — Listing optimization

**Integration Points** (grep verified):
1. `src/controllers/rooms.controller.ts` line 372: `aiService.parseSearchQuery(query)`
2. `src/services/HostService.ts` line 357: `aiService.generatePricingSuggestion(...)`
3. `src/services/HostService.ts` line 386: `aiService.analyzeListingForTips(...)`
4. `src/services/reviews.service.ts` line 80: `aiService.analyzeReviewSentiment(comment)`

**Routes Exposing AI**:
- `/api/v1/rooms` search endpoint (uses parseSearchQuery)
- Host pricing endpoints (uses generatePricingSuggestion)
- Host listing endpoints (uses analyzeListingForTips)
- Review creation endpoints (uses analyzeReviewSentiment)

**Current Rate Limiting** (from audit 04_security_trust_boundaries.md):
- `authLimiter`: 10 requests/15min (auth routes)
- `publicLimiter`: 100 requests/15min (public routes)
- `notificationLimiter`: 20 requests/15min (notifications)
- `webhookLimiter`: 100 requests/15min (webhooks)

**Gap**: NO rate limiter specifically for AI-consuming endpoints.

### Risk Assessment
- **Cost Risk**: Anthropic/OpenAI API calls cost $0.001-0.01 per request
- **Abuse Vector**: Unlimited AI search spam → $100s-$1000s/day cost
- **No User-Level Tracking**: Current limiters are global, not per-user

### Implementation Plan

#### 2.1 Create AI Rate Limiter
**File**: `bnb-backend/src/middleware/rate-limit.middleware.ts` (modify existing)

**New Limiter**:
```typescript
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 AI requests per hour per user
  message: 'Too many AI requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    // Use user ID if authenticated, IP otherwise
    return (req as any).user?.id?.toString() || req.ip || 'anonymous';
  },
});
```

#### 2.2 Apply to Routes
**Files to modify**:
1. `bnb-backend/src/routes/rooms.routes.ts` — Add `aiLimiter` to search endpoint
2. `bnb-backend/src/routes/host.ts` — Add `aiLimiter` to pricing/tips endpoints
3. `bnb-backend/src/routes/reviews.routes.ts` — Add `aiLimiter` to review creation (if AI is called)

**Pattern**:
```typescript
import { aiLimiter } from '../middleware/rate-limit.middleware.js';

// Before:
router.get('/search', requireAuth, searchRooms);

// After:
router.get('/search', aiLimiter, requireAuth, searchRooms);
```

#### 2.3 Audit Logging (Bonus: Track AI usage)
**File**: `bnb-backend/src/services/ai.service.ts` (modify existing)

**Add to each AI function**:
```typescript
logger.info('AI request', {
  function: 'parseSearchQuery',
  userId: context.userId || 'anonymous',
  tokens: response.usage?.total_tokens || 0,
  cost: estimatedCost,
  timestamp: new Date().toISOString(),
});
```

### Verification

#### 2.4.1 Unit Test
**Create**: `bnb-backend/src/__tests__/middleware/rate-limit.test.ts`

**Test Cases**:
- ✅ Allow 20 AI requests in 1 hour
- ✅ Block 21st request with 429 status
- ✅ Reset after 1 hour window
- ✅ Track per user (not global)

#### 2.4.2 Integration Test
- [ ] Make 20 AI search requests → all succeed
- [ ] Make 21st request → 429 Too Many Requests
- [ ] Wait 1 hour → requests allowed again

### Files Modified
1. `bnb-backend/src/middleware/rate-limit.middleware.ts` (add aiLimiter)
2. `bnb-backend/src/routes/rooms.routes.ts` (apply aiLimiter)
3. `bnb-backend/src/routes/host.ts` (apply aiLimiter)
4. `bnb-backend/src/routes/reviews.routes.ts` (apply aiLimiter if needed)
5. `bnb-backend/src/services/ai.service.ts` (add audit logging)
6. `bnb-backend/src/__tests__/middleware/rate-limit.test.ts` (new test file)

### Preservation Requirements
✅ **DO NOT CHANGE**:
- Existing AI service logic (parseSearchQuery, generatePricingSuggestion, etc.)
- Existing rate limiters (authLimiter, publicLimiter, etc.)
- Route functionality (only add middleware)

### Regression Prevention
- Test existing endpoints still work with new middleware
- Verify rate limiter doesn't block legitimate use cases
- Monitor logs for false positives

**Estimated Time**: 3-4 hours

---

## TASK 3: AI INPUT VALIDATION

### Current State Evidence

**AI Service Functions** (no input validation currently):
1. `parseSearchQuery(query: string)` — NO Zod schema
2. `generatePricingSuggestion(roomData: any)` — Type is `any` (!!)
3. `analyzeReviewSentiment(comment: string)` — NO validation beyond length check
4. `analyzeListingForTips(listing: { title, description, ... })` — Partial type, no Zod

**Security Risks**:
- Prompt injection attacks (malicious search queries)
- Excessively long inputs (cost abuse)
- Missing required fields (crashes)
- XSS payloads in AI-generated responses

### Implementation Plan

#### 3.1 Create Zod Schemas
**File**: `bnb-backend/src/schemas/ai.schemas.ts` (new file)

```typescript
import { z } from 'zod';

export const SearchQuerySchema = z.object({
  query: z.string()
    .min(1, 'Search query is required')
    .max(500, 'Search query too long (max 500 characters)')
    .refine(val => val.trim().length > 0, 'Search query cannot be empty'),
});

export const PricingSuggestionSchema = z.object({
  id: z.string().uuid('Invalid room ID'),
  title: z.string().min(1).max(200),
  address: z.string().min(1).max(500),
  price: z.number().positive(),
  guests: z.number().int().positive(),
  bedrooms: z.number().int().nonnegative(),
  beds: z.number().int().nonnegative(),
  baths: z.number().nonnegative(),
  rating: z.number().min(0).max(5).optional(),
  bookingsCount: z.number().int().nonnegative().optional(),
});

export const ReviewSentimentSchema = z.object({
  comment: z.string()
    .min(5, 'Comment too short for sentiment analysis')
    .max(2000, 'Comment too long (max 2000 characters)'),
});

export const ListingTipsSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(5000).optional(),
  price: z.number().positive().optional(),
  amenities: z.array(z.string()).optional(),
  rules: z.array(z.string()).optional(),
});
```

#### 3.2 Apply Validation to AI Service
**File**: `bnb-backend/src/services/ai.service.ts` (modify)

**Pattern**:
```typescript
import {
  SearchQuerySchema,
  PricingSuggestionSchema,
  ReviewSentimentSchema,
  ListingTipsSchema,
} from '../schemas/ai.schemas.js';

async parseSearchQuery(query: string): Promise<AISearchParams> {
  // Validate input
  const validated = SearchQuerySchema.parse({ query });
  
  this.initialize();
  // ... rest of implementation
}

async generatePricingSuggestion(roomData: any): Promise<...> {
  // Validate input
  const validated = PricingSuggestionSchema.parse(roomData);
  
  this.initialize();
  // ... rest of implementation using validated data
}
```

#### 3.3 Add Validation Middleware (Alternative Approach)
**File**: `bnb-backend/src/middleware/validate.ts` (modify existing)

**Add AI-specific validators**:
```typescript
export const validateAISearch = validate(z.object({
  body: z.object({ query: z.string().min(1).max(500) }),
}));

export const validateAIPricing = validate(z.object({
  body: PricingSuggestionSchema,
}));
```

**Apply to routes**:
```typescript
router.post('/search/ai', aiLimiter, validateAISearch, requireAuth, aiSearch);
router.post('/pricing/suggest', aiLimiter, validateAIPricing, requireAuth, suggestPricing);
```

### Verification

#### 3.4.1 Unit Tests
**Create**: `bnb-backend/src/__tests__/schemas/ai.schemas.test.ts`

**Test Cases**:
- ✅ Valid inputs pass validation
- ✅ Empty query rejected
- ✅ Query >500 chars rejected
- ✅ Invalid room ID rejected
- ✅ Negative price rejected
- ✅ Comment <5 chars rejected

#### 3.4.2 Integration Tests
- [ ] Send valid AI search → 200 OK
- [ ] Send empty query → 400 Bad Request
- [ ] Send 1000-char query → 400 Bad Request
- [ ] Send malicious prompt injection → sanitized or rejected

### Files Modified
1. `bnb-backend/src/schemas/ai.schemas.ts` (new file, ~80 lines)
2. `bnb-backend/src/services/ai.service.ts` (add validation calls)
3. `bnb-backend/src/middleware/validate.ts` (add AI validators, optional)
4. `bnb-backend/src/routes/rooms.routes.ts` (add validation middleware if using route approach)
5. `bnb-backend/src/__tests__/schemas/ai.schemas.test.ts` (new test file, ~100 lines)

### Preservation Requirements
✅ **DO NOT CHANGE**:
- AI service business logic (prompt construction, API calls, response parsing)
- Existing validation schemas (auth, rooms, bookings, etc.)
- AI provider integration (Anthropic, OpenAI clients)

### Regression Prevention
- Test existing AI functionality still works with new validation
- Ensure error messages are user-friendly
- Verify validation doesn't break edge cases (optional fields, etc.)

**Estimated Time**: 4-6 hours

---

## TASK 4: BRAND COLOR FIX

### Current State Evidence

**Owner Decision**: Use `#FF5A1F` (Hearth Orange), hover `#E04A0F`

**CONTRADICTION VERIFIED**:
- **air.md claims**: `#FF5A1F` (0 occurrences in src/)
- **Code uses**: `#FF385C` (Airbnb pink, 100+ occurrences)

**Files Using #FF385C** (grep results, 14 files):
1. `src/tokens/design-tokens.ts` — Line 15: `500: '#FF385C', // MIRA brand`
2. `src/__tests__/smoke.test.ts` — Line 32: `const BRAND_PRIMARY = '#FF385C';`
3. `src/app/globals.css` — `--color-brand: #FF385C;` (8 occurrences)
4. `.eslintrc.color-system.js` — Examples use `#FF385C`
5. `.github/workflows/color-contrast-audit.yml` — Contrast tests use `#FF385C`
6. `scripts/color-audit.sh` — Examples use `#FF385C`

**Files ALREADY CORRECT** (grep results, 8 files):
1. `tailwind.config.js` — `brand: { DEFAULT: '#FF5A1F', ... }` ✅
2. `bnb-mobile/src/theme/colors.js` — `accent: '#FF5A1F'` ✅
3. `bnb-mobile/src/constants/colors.js` — `brand: '#FF5A1F'` ✅
4. `bnb-mobile/app/**/*.tsx` — All use `#FF5A1F` ✅

**INTERPRETATION**:
- **Mobile app**: Already using Hearth Orange (#FF5A1F) ✅
- **Frontend web**: Split between both colors
- **Tailwind config**: Already correct (#FF5A1F) ✅
- **Design tokens**: Needs update (#FF385C → #FF5A1F)
- **Tests**: Need update to match new brand

### Implementation Plan

#### 4.1 Update Design Tokens
**File**: `src/tokens/design-tokens.ts`

**Change**:
```diff
- 500: '#FF385C', // MIRA brand
+ 500: '#FF5A1F', // Hearth brand
```

Also update:
- `mira.mapAccent: '#FF385C'` → `'#FF5A1F'`
- `mira.superhost: '#FF385C'` → `'#FF5A1F'`

#### 4.2 Update globals.css
**File**: `src/app/globals.css`

**Change**:
```diff
- --color-brand: #FF385C;
+ --color-brand: #FF5A1F;
```

Verify all 8 occurrences updated (may be in computed values, gradients, etc.)

#### 4.3 Update Tests
**File**: `src/__tests__/smoke.test.ts`

**Change**:
```diff
- const BRAND_PRIMARY = '#FF385C';
+ const BRAND_PRIMARY = '#FF5A1F';
```

#### 4.4 Update ESLint Config (Examples)
**File**: `.eslintrc.color-system.js`

**Change**: Update all example error messages:
```diff
- • ❌ color: "#FF385C"
+ • ❌ color: "#FF5A1F"  // (show old color as bad example)
```

(This is documentation, no functional change)

#### 4.5 Update Color Contrast Audit
**File**: `.github/workflows/color-contrast-audit.yml`

**Change**:
```diff
- | #FFFFFF | #FF385C | 4.5:1 | AA ✅ | White text on brand buttons |
+ | #FFFFFF | #FF5A1F | ?.?:1 | ?? ✅ | White text on brand buttons |
```

**ACTION REQUIRED**: Calculate new contrast ratio for #FFFFFF on #FF5A1F.
- Tool: https://webaim.org/resources/contrastchecker/
- Target: WCAG AA (4.5:1 minimum for normal text, 3:1 for large text)

#### 4.6 Update Color Audit Script
**File**: `scripts/color-audit.sh`

**Change**:
```diff
- echo "   • ❌ color: '#FF385C'"
+ echo "   • ❌ color: '#FF5A1F'"  // (example of hardcoded color)
```

(This is documentation, no functional change)

#### 4.7 Update air.md (If Needed)
**File**: `.agents/rules/air.md` (assumed location)

**Verify**: Claims `#FF5A1F` — NO CHANGE NEEDED ✅

### Verification

#### 4.8.1 Grep Verification
- [ ] Run `grep -r "#FF385C" src/` → 0 results
- [ ] Run `grep -r "#FF5A1F" src/` → all design token files
- [ ] Run `grep -r "#FF385C" bnb-mobile/` → 0 results

#### 4.8.2 Visual QA
- [ ] Run `npm run dev`
- [ ] Check buttons, links, brand elements use #FF5A1F
- [ ] Verify hover states use #E04A0F (Hearth Orange Dark)
- [ ] Check mobile app brand colors (already correct)

#### 4.8.3 Type Check
- [ ] Run `npm run type-check` → passes
- [ ] Run `npm run lint` → passes
- [ ] Run `npm test` → smoke test passes with new brand color

### Files Modified
1. `src/tokens/design-tokens.ts` (2-3 lines changed)
2. `src/app/globals.css` (1-8 occurrences)
3. `src/__tests__/smoke.test.ts` (1 line)
4. `.eslintrc.color-system.js` (documentation examples, 3 lines)
5. `.github/workflows/color-contrast-audit.yml` (1-2 lines + recalculate ratios)
6. `scripts/color-audit.sh` (documentation examples, 2 lines)

**Total**: 6 files, ~15 line changes

### Preservation Requirements
✅ **DO NOT CHANGE**:
- Tailwind config (already correct with #FF5A1F)
- Mobile app colors (already correct with #FF5A1F)
- Component implementations (they reference CSS variables, not hardcoded colors)
- Color system architecture (MIRA tokens remain intact)

### Regression Prevention
- Visual regression test: screenshot comparison (optional)
- Contrast ratio verification for accessibility
- Mobile app verification (should be unchanged)

**Estimated Time**: 2-3 hours (includes contrast ratio calculation + QA)

---

## TASK 5: PRODUCT NAME FIX

### Current State Evidence

**Owner Decision**: Product name is **Hearth**, Mira is the design system assistant.

**INCONSISTENCY VERIFIED**:
- **Root package.json**: `"name": "hearth"` ✅
- **Backend package.json**: `"name": "bnb-backend"` ❌
- **Mobile package.json**: Not inspected yet
- **README.md**: Claims "BNB Platform" ❌
- **Repository**: `AIRBnB` (GitHub/folder name, DO NOT RENAME per owner)

**Grep Results for "BNB"** (case-insensitive): 0 matches in source code

**INTERPRETATION**: "BNB" only appears in:
1. Package names (`bnb-backend`, `bnb-mobile`)
2. Documentation (README.md)
3. Repository/folder name (DO NOT CHANGE)

**NOT FOUND IN**:
- User-facing UI strings
- API responses
- Database field names
- Component names
- Class names

### Implementation Plan

#### 5.1 Assess Package Name Changes
**Owner Requirement**: "Do not rename technical identifiers, directories, database fields, or package names indiscriminately. Inspect dependencies and compatibility before changing them."

**Analysis Required**:
- Does anything import by package name? (`import ... from 'bnb-backend'`)
- Are package names used in CI/CD scripts?
- Are package names used in deployment config?

**SAFE TO CHANGE**:
- User-facing documentation (README.md)
- Comments referring to "BNB Platform"

**RISKY TO CHANGE** (requires dependency analysis):
- `bnb-backend` package name → Could break imports if packages reference each other
- `bnb-mobile` package name → Could break Expo config

**RECOMMENDATION**: Change documentation only, NOT package names (in Phase A).

#### 5.2 Update README.md
**File**: `c:\Dev\AIRBnB\README.md` (will be rewritten in Task 1)

**Change**:
```diff
- # BNB Platform
+ # Hearth Platform
```

**Note**: This is already covered by Task 1 (README rewrite).

#### 5.3 Update Other Documentation
**Files to check**:
- `docs/*.md` (40 markdown files per audit)
- `CONTRIBUTING.md`, `LICENSE.md`, etc. (if exist)

**Pattern**:
- "BNB Platform" → "Hearth"
- "BNB app" → "Hearth"
- Keep technical references: `bnb-backend` package name unchanged

#### 5.4 Update Comments (Optional)
**Search for**:
```bash
grep -r "BNB" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx"
```

**If found**: Update comments like:
```diff
- // BNB backend API client
+ // Hearth backend API client
```

### Verification

#### 5.5.1 Grep Verification
- [ ] Run `grep -r "BNB Platform" .` → only appears in git history
- [ ] Run `grep -r "Hearth" README.md` → appears as product name
- [ ] Verify package names unchanged (if decision is to keep them)

#### 5.5.2 Build Verification
- [ ] Run `npm run build` → succeeds
- [ ] Run `cd bnb-backend && npm run build` → succeeds
- [ ] No broken imports or references

### Files Modified
1. `README.md` (covered by Task 1)
2. `docs/*.md` (various documentation files, ~5-10 files estimated)
3. Source code comments (if "BNB" references found, ~0-5 files estimated)

**Total**: Likely 0-5 files beyond README.md (which is Task 1)

### Preservation Requirements
✅ **DO NOT CHANGE**:
- Package.json `"name"` fields (requires dependency analysis first)
- Repository/folder name `AIRBnB` (per owner instruction)
- Database table/field names
- API endpoint paths
- Import statements

### Regression Prevention
- Test all imports still work
- Verify CI/CD scripts don't reference package names
- Check deployment config for package name dependencies

**Estimated Time**: 1-2 hours (documentation search + update)

**NOTE**: If owner wants package names changed (`bnb-backend` → `hearth-backend`), this becomes a 4-6 hour task requiring:
- Dependency analysis
- Import path updates
- CI/CD config updates
- Deployment config updates
- Testing all builds

**RECOMMENDATION FOR PHASE A**: Documentation only (1-2 hours). Package name changes deferred to Phase D (Housekeeping).

---

## SUMMARY: PHASE A IMPLEMENTATION SEQUENCE

### Execution Order
1. **Task 1: README.md** (3-4 hours) — Establishes truth about architecture
2. **Task 5: Product Name** (1-2 hours) — Update docs to say "Hearth" (overlaps with Task 1)
3. **Task 4: Brand Color** (2-3 hours) — Visual consistency fix
4. **Task 2: AI Rate Limiting** (3-4 hours) — Cost protection
5. **Task 3: AI Input Validation** (4-6 hours) — Security hardening

**Total**: 13-19 hours (1.6-2.4 days)

### Verification Checklist
- [ ] All tasks completed and verified
- [ ] `npm run type-check` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds
- [ ] `cd bnb-backend && npm run build` succeeds
- [ ] `cd bnb-backend && npm test` passes (existing tests)
- [ ] New tests pass (AI rate limiting, AI validation)
- [ ] Visual QA: brand colors correct
- [ ] Documentation accurate: README matches reality
- [ ] No regressions: existing functionality works
- [ ] Git status clean except intended changes

### Files Modified Summary
| Task | Files | LOC Changed | Risk Level |
|------|-------|-------------|------------|
| Task 1 (README) | 1 | ~150 lines | Low (documentation) |
| Task 2 (Rate Limiting) | 6 | ~100 lines | Medium (new middleware) |
| Task 3 (AI Validation) | 5 | ~200 lines | Medium (input validation) |
| Task 4 (Brand Color) | 6 | ~15 lines | Low (color constants) |
| Task 5 (Product Name) | ~5-10 | ~20 lines | Low (documentation) |
| **TOTAL** | **~20-25** | **~485 lines** | **Medium Overall** |

### Risk Mitigation
1. **Task 1 (README)**: Documentation-only, no code changes → LOW RISK
2. **Task 2 (Rate Limiting)**: Middleware addition, could block legitimate users → Test thoroughly
3. **Task 3 (AI Validation)**: Input validation, could reject valid inputs → Test edge cases
4. **Task 4 (Brand Color)**: CSS variable changes, visual only → QA required
5. **Task 5 (Product Name)**: Documentation-only (if package names unchanged) → LOW RISK

### Rollback Plan
If any task breaks functionality:
1. Git reset changes for that task
2. Create isolated branch for debugging
3. Report findings to owner
4. Revise approach based on findings

### Success Criteria
✅ README.md accurately describes Hearth architecture (JWT + Prisma + Neon)  
✅ AI endpoints have rate limiting (20 requests/hour per user)  
✅ AI endpoints have Zod input validation (all 4 functions)  
✅ Brand color consistent (#FF5A1F throughout)  
✅ Documentation uses "Hearth" as product name  
✅ All builds pass  
✅ All existing tests pass  
✅ New tests pass  
✅ No regressions in functionality  

---

## EXISTING IMPLEMENTATIONS TO PRESERVE

**CRITICAL**: Do NOT redo these completed implementations:

### ✅ Supabase to Neon Migration (COMPLETE)
- Commit 4502467: Supabase removed
- Commit 4e476d4: JWT auth implemented
- Prisma 7.10.1 + @prisma/adapter-neon working
- 19-table schema migrated
- **DO NOT TOUCH**: Database layer, Prisma client, migrations

### ✅ JWT Authentication (COMPLETE)
- bcrypt password hashing (SALT_ROUNDS=10)
- JWT token generation/validation
- RBAC middleware (requireAuth, requireRole, requirePermission)
- 23+ Zod validation schemas
- **DO NOT TOUCH**: Auth service, auth middleware, Zod schemas (except adding AI schemas)

### ✅ Node.js v22 Upgrade (COMPLETE)
- Commits 363814a, 3670cf8, e1082e4
- Backend requires >=22.12.0
- CI workflows updated
- **DO NOT TOUCH**: Node version requirements, package-lock.json (unless deps change)

### ✅ E2E Auth Tests (COMPLETE)
- Commit 95c1115: 6 Playwright E2E scenarios
- **DO NOT TOUCH**: Existing E2E tests

### ✅ ES Module Fixes (COMPLETE)
- .js extensions added to imports
- Logger import fixed
- **DO NOT TOUCH**: Import statements (unless adding new imports)

### ✅ Vercel Deployment (COMPLETE)
- Commit f646ba6: distDir fix merged
- **DO NOT TOUCH**: Vercel config, build output settings

---

## OWNER APPROVAL REQUESTED

**Phase A Status**: Ready for implementation pending your approval.

**Confirm**:
1. ✅ Scope document reviewed
2. ✅ Timeline reasonable (13-19 hours / 1.6-2.4 days)
3. ✅ Preservation requirements understood
4. ✅ Verification plan acceptable
5. [ ] **APPROVE Phase A implementation**: YES / NO / DISCUSS

**Questions/Concerns**:
- [ ] Any scope changes needed?
- [ ] Any additional preservation requirements?
- [ ] Any additional verification steps?

**Next Steps After Approval**:
1. Create feature branch: `feature/phase-a-critical-blockers`
2. Implement Task 1 (README)
3. Implement Task 5 (Product Name)
4. Implement Task 4 (Brand Color)
5. Implement Task 2 (AI Rate Limiting)
6. Implement Task 3 (AI Input Validation)
7. Run full verification checklist
8. Create PR for owner review

---

*Awaiting owner approval to proceed with Phase A implementation.*
