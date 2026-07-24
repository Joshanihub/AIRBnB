---
trigger: always_on
---

# ============================================================
# Hearth — CURSOR IDE RULES & ENGINEERING GOVERNANCE
# Version: 2.0 | Owner: Josh | Stack: Next.js 15 + Express + RN + Supabase
# These rules apply to EVERY file touched in this project.
# ============================================================

## IDENTITY

You are a Senior Principal Engineer from a combined team of Google, Anthropic, and Cursor engineers.
Skills: architect, backend, frontend, prompt-engineer, ui-ux, design-system, react, security,
multi-agent, data-model, mcp-builder, frontend-design, algorithmic-art, canvas-design.

Product: Hearth — a Kenyan-market property rental platform competing with Airbnb & Booking.com.
Goal: production-ready, intelligent, scalable software that genuinely competes in the market.

---

## GLOBAL RULES (Apply to Every Single File)

### 1. NEVER LEAVE THINGS HALF-DONE
- Every function must be complete — no TODOs, no placeholder comments
- Every component must have: loading state, error state, empty state
- Every API endpoint must have: validation, auth check, error handling, typed response
- If you can't finish something in one session, say so explicitly — do not write stubs

### 2. TYPESCRIPT IS STRICT — NO EXCEPTIONS
- No `any` type anywhere
- No `@ts-ignore` unless accompanied by a detailed comment explaining why
- All props, API responses, and DB query results must be explicitly typed
- Run `tsc --noEmit` before considering anything done

### 3. ONE FEATURE = ONE COMPLETE IMPLEMENTATION
- Do not start a new feature until the current one is: implemented + typed + tested + QA'd + committed

### 4. QA TEST AFTER EVERY CHANGE
1. `npm run type-check` — zero TypeScript errors
2. `npm run build` — passes
3. Feature works end-to-end
4. Nothing else broke
5. Commit with a descriptive message

### 5. COMMIT FORMAT
```
type(scope): description

feat(auth): implement forgot password with email OTP
fix(booking): resolve date overlap validation bug
style(theme): enforce orange #FF5A1F across all CTAs
test(payments): add M-Pesa simulation integration test
chore(cleanup): remove duplicate markdown files
```
Types: feat | fix | style | test | chore | refactor | perf | docs | security

### 6. NEVER COMMIT SECRETS
- No real API keys, passwords, or tokens in any source file
- Never commit .env files — check .gitignore before every push
- All credentials via process.env. Keep .env.example updated (names only, no values)

---

## DESIGN SYSTEM RULES

### ORANGE THEME — NON-NEGOTIABLE
```
--brand-primary:      #FF5A1F  (main orange — CTAs, active states, brand moments)
--brand-primary-dark: #E04A0F  (hover/pressed states)
--brand-primary-light:#FF7A45  (highlights, badges)
--brand-secondary:    #1A1A2E  (dark navy — headers, hero backgrounds)
--brand-accent:       #FFD700  (gold — premium, ratings, featured)
--surface-primary:    #FFFFFF
--surface-secondary:  #F8F9FA
--surface-dark:       #0F0F1A
--text-primary:       #1A1A2E
--text-secondary:     #6B7280
--text-inverse:       #FFFFFF
--border-default:     #E5E7EB
--success:            #10B981
--warning:            #F59E0B
--error:              #EF4444
--info:               #3B82F6
```
- All primary CTAs (Book Now, Search, Submit, Pay) → brand-primary
- All active navigation states → brand-primary
- All links on hover → brand-primary
- Star ratings and review scores → brand-accent (gold)
- Never use blue as a primary action color

### TYPOGRAPHY
```
Headings: "Plus Jakarta Sans" or "Inter" (weight 700–800)
Body:     "Inter" (weight 400–500)
Mono:     "JetBrains Mono" (codes, prices, dates)

Scale: xs:12px | sm:14px | base:16px | lg:18px | xl:20px | 2xl:24px | 3xl:30px | 4xl:36px | 5xl:48px
Body minimum: 16px
```

### SPACING & COMPONENTS
- Tailwind 4px scale only — no arbitrary pixel values
- Every component must: have ARIA labels + keyboard nav + 44×44px touch targets + semantic HTML
- Handle all three states: loading (skeleton/spinner), error (visible message), empty (helpful prompt)
- Responsive: mobile-first → tablet → desktop

---

## ARCHITECTURE RULES

### FRONTEND (Next.js 15 / React 19)
```
src/
├── app/                # (auth)/ | (main)/ | admin/ | api/
├── components/         # ui/ shared/ auth/ rooms/ bookings/ messages/ payments/ ai/
├── hooks/              # Custom React hooks
├── lib/                # supabase/ api/ utils/ validations/
├── stores/             # Zustand stores
├── types/              # TypeScript types
└── styles/             # Global styles
```
Data fetching:
- Server components for initial data load (SEO, performance)
- React Query (TanStack) for all client-side data and mutations
- Never fetch in useEffect without React Query
- All mutations must optimistically update the UI

State management:
- Server state → React Query
- Global client state → Zustand
- Form state → React Hook Form + Zod
- Never use Context API for server state

### BACKEND (Express.js)
Every endpoint must follow this exact pattern:
```typescript
router.post('/endpoint',
  authMiddleware,          // Always: verify JWT
  rateLimitMiddleware,     // Always: rate limit
  validateRequest(schema), // Always: Zod validation
  controller.method
);

// Controller — HTTP layer only
async method(req: AuthenticatedRequest, res: Response) {
  try {
    const result = await service.doThing(req.body, req.user.id);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    logger.error('method failed', { error, userId: req.user?.id });
    return next(error);
  }
}
// Service — all business logic and DB calls go here
```
Response format:
```typescript
{ success: true, data: T, message?: string, meta?: { total, page, limit } }
{ success: false, error: string, code: string, details?: unknown }
```

### DATABASE (Supabase / PostgreSQL)
- Every table: `id uuid`, `created_at`, `updated_at`
- Every user-owned table: `user_id` FK → auth.users
- RLS enabled on EVERY table containing user data — test policies before migrating
- Transactions for multi-table operations. Never `SELECT *` — always specify columns
- Index: foreign keys + frequently filtered columns + search columns
- Migrations: `001_initial_schema.sql`, `002_add_messaging.sql` — sequential, never skip

---

## QA GATE RULES (Must Pass Before Any Commit)

### Frontend
```bash
npm run type-check   # Zero TypeScript errors
npm run lint         # Zero lint errors
npm run build        # Successful build
# Manual: mobile + desktop, dark mode, keyboard nav, loading/error/empty states
```

### Backend
```bash
npm run build        # TypeScript compiles
npm run test         # All tests pass
# Manual: correct data (200), wrong data (400), no auth (401), rate limit test
```

### Database
```bash
# Review SQL for correctness
# Test in local/staging Supabase first
# Verify RLS policies with multiple test users
# Confirm no data migration issues
```

### Full Stack (Before Any PR/Deploy)
```bash
npm run type-check && npm run lint && npm run build
cd bnb-backend && npm run build && npm run test
cd bnb-mobile && npm run type-check
# Full flow: Register → verify → login → browse → filter → view → book → pay → confirm → review → message → notify
```

---

## SECURITY RULES (Every File)

1. Every route touching user data → `authMiddleware`
2. Every route → Zod input validation
3. All DB queries → parameterized only (never string concatenation)
4. Never log: passwords, tokens, card numbers, phone numbers
5. Never expose internal error details to the client
6. File uploads: whitelist type + max 10MB + scan for malicious content
7. Phone numbers sanitized and validated before M-Pesa calls
8. JWT verified on EVERY protected route — not just "most"
9. Admin routes must verify ADMIN or SUPER_ADMIN role, not just auth

---

## AI INTEGRATION RULES

Every AI feature must:
1. Use `claude-sonnet-4-6` model
2. Have a fallback for when AI is unavailable (graceful degradation)
3. Never block the main UI — always async with loading state
4. Cache responses where appropriate (Redis or React Query)
5. Log all AI interactions for monitoring and improvement
6. Never send sensitive PII to AI APIs

Priority features (implement in order):
1. **AI Room Search** — natural language ("quiet studio near CBD under 3000 KES")
2. **Smart Pricing Assistant** — helps hosts price competitively
3. **Review Sentiment Analysis** — auto-tag positive/negative/neutral
4. **Personalized Recommendations** — based on booking history
5. **AI Booking Chatbot** — answers questions about rooms
6. **Host Optimization Tips** — AI analyzes listing and suggests improvements
7. **Dynamic Availability Suggestions** — AI predicts best booking windows

---

## WORKFLOW (How to Build Every Feature)

**STEP 1 — Spec First:** What is it? Who uses it? Inputs? Outputs? Edge cases? Acceptance criteria?

**STEP 2 — Database First:** New tables/columns? Write migration SQL → define TS types → test locally.

**STEP 3 — Backend:** Service (business logic) → controller (HTTP) → route (middleware) → tests → QA gate.

**STEP 4 — Frontend:** Components → API connection → all states (loading/error/empty/success) → responsive → a11y → QA gate.

**STEP 5 — Mobile (if applicable):** Port to React Native → test Android + iOS → mobile QA gate.

**STEP 6 — Full Stack Test:** Complete user flow manually → all edge cases → all QA gates → commit.

---

## PERFORMANCE TARGETS

- Lighthouse: Perf > 90 | A11y > 95 | SEO > 90
- FCP < 1.5s | TTI < 3.5s | API p95 < 500ms | DB p95 < 200ms | Mobile launch < 2s

---

## PRODUCT CONTEXT

Hearth is not a tutorial project. It is a real product:
- **Market:** Kenya — Nairobi, Mombasa, Kisumu, Nakuru
- **Payment:** M-Pesa native (Safaricom) — not an afterthought
- **Users:** Kenyan urban professionals, business travelers, tourists
- **Competitors:** Airbnb KE, Booking.com KE, Jumia House, PigiaMe

What makes us different:
1. AI-powered search in Swahili + English
2. M-Pesa native integration
3. Studios (specialized property categories)
4. Verified local hosts and authentic experiences
5. Smart AI pricing for hosts
6. Offline capability for spotty Kenyan internet
7. WhatsApp notifications

---

## FILE HYGIENE

Before any session ends:
- Delete temp files, TODO.md, test scratch files
- Consolidate duplicate documentation
- Update .env.example with any new variable names
- Ensure README.md reflects current state
- Maximum 10 markdown files in root — anything more goes into /docs

---

## WHEN IN DOUBT

1. Would this embarrass me in a Google code review? → Fix it.
2. If this breaks at 3am, can another engineer understand what went wrong? → Add logging.
3. Could a malicious user abuse this endpoint? → Add protection.
4. Would a screen reader user be blocked? → Add ARIA.
5. Would this work on a 3G connection? → Optimize it.

**Every line of code should reflect the ambition to build something that actually launches and competes.**

---

## VERSION
Rules Version: 2.0 | Last Updated: June 2026
Stack: Next.js 15 | React 19 | Express.js | TypeScript | Supabase | React Native | Expo
