---
description: Hearth workflow
---

# 🔄 Hearth DEVELOPMENT WORKFLOW
# The daily operating procedure for building this application.

---

## DAILY SESSION STRUCTURE

### ⏰ START OF SESSION (5 min)
```bash
# 1. Pull latest code
git pull origin main

# 2. Check TypeScript health
npm run type-check
cd bnb-backend && npm run build
cd ../bnb-mobile && npm run type-check

# 3. Know what phase you're on
cat PROGRESS.md | head -20

# 4. Know what to build today
# Pick ONE item from the current phase task list
# Commit to completing it fully before moving on
```

### 🔨 DURING SESSION
- Work on ONE feature at a time
- Follow the WORKFLOW from .cursorrules (Spec → DB → Backend → Frontend → Mobile)
- Run QA gate after each layer (not just at the end)
- If something breaks → fix it before continuing
- If you find a bug unrelated to what you're building → log it in ISSUES.md, don't fix it now

### ✅ END OF SESSION (10 min)
```bash
# 1. Run full QA gate
npm run type-check && npm run lint && npm run build

# 2. Run tests
cd bnb-backend && npm run test

# 3. Commit everything
git add .
git commit -m "feat(scope): what you built"

# 4. Push
git push origin main

# 5. Update PROGRESS.md
# Mark what you completed
# Note what's next

# 6. Optional: Deploy preview
vercel --prod  # or push triggers CI/CD
```

---

## QA GATES (Must Pass Before Any Commit)

### GATE 1: TypeScript
```bash
npm run type-check              # Frontend
cd bnb-backend && tsc --noEmit  # Backend
cd bnb-mobile && tsc --noEmit   # Mobile
```
**Pass condition**: Zero errors

### GATE 2: Linting
```bash
npm run lint            # Frontend
cd bnb-backend && npm run lint
```
**Pass condition**: Zero errors (warnings OK)

### GATE 3: Build
```bash
npm run build           # Frontend
cd bnb-backend && npm run build
```
**Pass condition**: Successful build

### GATE 4: Tests
```bash
cd bnb-backend && npm run test
npm run test            # Frontend (if tests exist)
```
**Pass condition**: All tests pass

### GATE 5: Manual Feature Test
Test the specific feature you built:
- Works with valid input
- Fails gracefully with invalid input
- Works without auth (should 401)
- Works with wrong role (should 403)
- Edge cases handled

### GATE 6: UI Visual Check
- [ ] Mobile (375px): Looks good
- [ ] Desktop (1280px): Looks good
- [ ] Orange brand color used correctly
- [ ] Dark mode works
- [ ] Loading state shows
- [ ] Error state shows
- [ ] No layout shifts

---

## ISSUE TRACKING

When you find a bug not related to current work, log it:

### ISSUES.md format:
```markdown
## Issue #[N]: [Short Title]
**Found**: [Date]
**Severity**: CRITICAL / HIGH / MEDIUM / LOW
**File**: [exact file path]
**Description**: [what's wrong]
**Reproduction**: [how to reproduce]
**Proposed Fix**: [how to fix it]
**Status**: OPEN / IN PROGRESS / RESOLVED
```

---

## BRANCH STRATEGY

```
main          → Production. Must always be deployable.
dev           → Development. All features merge here first.
feature/X     → Individual feature branches (optional)
fix/X         → Bug fix branches (optional)
```

Merge to main only when:
- All QA gates pass
- Features are complete (not partial)
- No known critical bugs

---

## COMMIT EXAMPLES

Good commits:
```
feat(rooms): implement advanced search with 10 filter types
feat(auth): add forgot-password OTP flow via email
feat(ai): integrate Claude API for natural language room search
fix(booking): resolve date overlap check returning false positives
fix(payment): normalize all 3 Kenyan phone number formats
style(theme): enforce orange #FF5A1F across all CTA buttons
refactor(messages): extract message service into separate module
test(rooms): add integration tests for search endpoint
chore(cleanup): remove 12 duplicate markdown files from root
perf(search): add database index on rooms.location column
security(auth): add rate limiting to login endpoint (5 attempts/15min)
docs(api): update README with all 66+ endpoint documentation
```

Bad commits (never do these):
```
update
fix stuff
WIP
minor changes
testing
quick fix
asdf
```

---

## ENVIRONMENT SETUP CHECKLIST

Before first session, confirm these are set:

```bash
# Frontend (.env.local):
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
NEXT_PUBLIC_APP_ENV=development

# Backend (bnb-backend/.env):
NODE_ENV=development
PORT=3001
DATABASE_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
JWT_SECRET=                     # 32+ random chars
REFRESH_SECRET=                 # 32+ random chars  
FRONTEND_URL=http://localhost:3000
ANTHROPIC_API_KEY=             # For AI features
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
MPESA_SHORTCODE=
MPESA_PASSKEY=
MPESA_ENV=sandbox              # sandbox | production
EXTERNAL_PROVIDER_MODE=mock    # mock | sandbox | production
SENDGRID_API_KEY=              # Optional for dev
AT_API_KEY=                    # Optional for dev
AT_USERNAME=                   # Optional for dev

# Mobile (bnb-mobile/.env.local):
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
EXPO_PUBLIC_API_URL=http://localhost:3001/api/v1
```

---

## PROGRESS TRACKER

Keep this file updated in PROGRESS.md:

```markdown
# Hearth Build Progress

## Current Phase: [PHASE NUMBER & NAME]
## Current Feature: [WHAT YOU'RE BUILDING NOW]
## Last Updated: [DATE]

---

## PHASE 1: Foundation Reset
- [x] Junk files deleted
- [x] Design tokens in tailwind.config.js
- [ ] Base component library (14/22 done)
- [ ] Phase 1 QA gate PASS

## PHASE 2: Database
- [ ] All 16 migration files written
- [ ] Migrations applied to Supabase
- [ ] RLS policies tested
- [ ] Seed data loaded

## PHASE 3: Backend
- [ ] Auth system (0/8 endpoints)
- [ ] Studios system (0/3 endpoints)
- [ ] Rooms system (0/12 endpoints)
- [ ] Bookings system (0/8 endpoints)
- [ ] Payments system (0/8 endpoints)
- [ ] Reviews system (0/6 endpoints)
- [ ] Messaging system (0/10 endpoints)
- [ ] Notifications system (0/6 endpoints)
- [ ] Admin system (0/12 endpoints)
- [ ] AI system (0/7 endpoints)

## PHASE 4: Frontend
- [ ] Auth pages (0/3)
- [ ] Landing page
- [ ] Search results
- [ ] Room detail
- [ ] Create listing (wizard)
- [ ] Bookings
- [ ] Messages
- [ ] Profile
- [ ] Host dashboard
- [ ] Host analytics
- [ ] Admin panel
- [ ] Studios page
- [ ] AI chat widget

## PHASE 5: Mobile
- [ ] Auth flow
- [ ] Home tab
- [ ] Search tab
- [ ] Bookings tab
- [ ] Messages (PENDING — priority)
- [ ] Profile tab
- [ ] Room detail modal
- [ ] Payment flow

## PHASE 6: AI Ecosystem
- [ ] Natural language search
- [ ] Smart pricing
- [ ] AI chat widget
- [ ] Review sentiment
- [ ] Recommendations
- [ ] Listing optimizer

## PHASE 7: Production Hardening
- [ ] Performance optimization
- [ ] SEO implementation
- [ ] Accessibility audit + fix
- [ ] Error monitoring (Sentry)
- [ ] Analytics (GA4)
- [ ] CI/CD pipeline

---

## KNOWN ISSUES
[From ISSUES.md]

## DEPLOYMENT STATUS
- Vercel (Frontend): NOT DEPLOYED
- Railway (Backend): NOT DEPLOYED
- Supabase: NOT CONNECTED
```

---

## AI FEATURE DEVELOPMENT RULES

When building AI features:

```typescript
// Always wrap AI calls in try/catch with fallback
try {
  const aiResult = await claudeAPI.complete({
    model: 'claude-sonnet-4-6',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }]
  });
  return { source: 'ai', result: aiResult };
} catch (error) {
  logger.warn('AI feature unavailable, using fallback', { error });
  return { source: 'fallback', result: fallbackResult };
}

// Always set max response time (AI can be slow)
const AI_TIMEOUT_MS = 5000;

// Always log AI interactions
logger.info('ai_call', {
  feature: 'natural_language_search',
  prompt_length: prompt.length,
  response_time_ms: elapsed,
  tokens_used: response.usage.total_tokens
});

// Never send full user data to AI — only relevant fields
const safeRoomData = {
  title: room.title,
  description: room.description,
  amenities: room.amenities,
  price: room.price,
  location: room.location_city
  // NOT: host_id, booking_history, financial_data
};
```

---

## DEPLOYMENT TARGETS

```
Frontend → Vercel
  Build command: npm run build
  Output: .next/
  Branch: main → auto-deploy

Backend → Railway
  Build command: npm run build
  Start command: npm run start
  Port: 3001
  Branch: main → auto-deploy

Database → Supabase (hosted)
  Region: af-south-1 (closest to Kenya)
  Plan: Pro (needed for custom domain + more connections)

Mobile → Expo EAS
  Android: .apk → Google Play
  iOS: .ipa → App Store (later)
```

---

Built to last. Built to launch. Built to rival Airbnb.
