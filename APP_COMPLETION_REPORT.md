# AIRBnB App — Completion Report
Generated: 2026-02-18

---

## ✅ Fixes Applied Automatically

### 1. `src/hooks/useAuth.tsx`
- `logout()` and `refreshToken()` were hardcoded to `http://localhost:5000`. Now use `process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1'`.

### 2. `src/app/register/page.tsx`
- API call hardcoded to `http://localhost:5000/api/v1/auth/signup` → now uses env var.
- Manager role was incorrectly set to `'SUPER_ADMIN'` → changed to `'host'`.
- All `icon={...}` props on `<Input>` → changed to `leftIcon={...}` (correct prop name per Input component definition).
- Added first-name validation.
- Role response from backend normalized to lowercase before storing in AuthContext.

### 3. `src/app/login/page.tsx`
- OTP Step 2 UI was completely missing: after requesting a code the user saw nothing. Added the 5-digit OTP input box grid with auto-focus, backspace navigation, a Verify button, and a "Change number" back link.

### 4. `src/app/my-bookings/page.tsx`
- Was calling `GET /bookings/my-bookings` which does not exist in the backend.
- Fixed to `GET /bookings` (the correct authenticated endpoint).

### 5. `src/services/real-api.ts`
- `paymentsAPI.getPaymentStatus(paymentId)` called `/payments/${id}/status` (wrong).
- Fixed to `/payments/status/${checkoutRequestId}` to match the backend route.

### 6. `src/app/admin/dashboard/page.tsx`
- Used a relative URL `/api/v1/admin/verify-token` in a `fetch()` call.
- Fixed to use the full URL via `process.env.NEXT_PUBLIC_API_URL`.

### 7. `src/app/booking/flow/page.tsx`
- Was rendering a `mockProperty` hardcoded object — completely disconnected from the real API.
- Replaced with a smart redirect component: if `?roomId=...` is provided → forwards to `/checkout/[id]`; otherwise → `/explore`.

### 8. `src/hooks/useHostingWizard.ts`
- Added `capacity` (guests/bedrooms/beds/baths), `amenities[]`, city, country to the WizardData type.
- `submitProperty()` now sends all collected fields including amenities, capacity, currency.
- Added `toggleAmenity()` helper.
- Exported `TOTAL_STEPS = 6` and `AVAILABLE_AMENITIES` list.

### 9. `src/app/host/homes/create/page.tsx`
- Was only 3 steps (category → basic info → pricing).
- Expanded to **6 full steps**:
  1. **Property Type** — 8 categories
  2. **Description** — title + description with character counter
  3. **Location** — street address, city, country select
  4. **Capacity** — counter UI for guests/bedrooms/beds/bathrooms
  5. **Amenities & Photos** — 20 amenity toggles + local image upload with preview grid (up to 10 photos, base64 stored until publish)
  6. **Pricing** — base price, cleaning fee, currency selector, live cost breakdown
- Added step-level validation (Next button disabled until required fields filled).
- Visual breadcrumb stepper with tick marks for completed steps.

### 10. `bnb-mobile/App.js` — Navigation Gaps Fixed
- `SavedScreen` was never mounted anywhere — added as a dedicated **Saved** tab in `ClientTabs` with a Heart icon and its own `SavedStack` (navigates to RoomDetails / Checkout).
- `ChatScreen` was never in the navigation — added to `HomeStack`, `ExploreStack`, `ProfileStack`, and as the dedicated **Chat** tab in `HostTabs` (opens AI assistant mode for hosts).
- `NavigationScreen` (turn-by-turn GPS) was unreachable — added to `HomeStack`, `ExploreStack`, and `BookingsStack` as `Navigation` screen (params: `bookingId`, `destination`, `roomName`).
- `OnboardingScreen` was never shown — `NavigationRoot` now reads `has_onboarded` from AsyncStorage on mount and renders `OnboardingScreen` first if the key is absent/false. After the user completes onboarding the screen calls `AsyncStorage.setItem('has_onboarded', 'true')` and calls `navigation.replace('Login')`.
- `BookingsStack` split from a bare `MyBookingsScreen` tab into its own stack (Bookings → RoomDetails → Checkout → Navigation → Reviews).

---

## ⚠️ What Requires Your Manual Intervention

### A. Environment Variables — REQUIRED before deploying
Set these in `.env.local` (development) and Vercel/Railway (production):

```
# Frontend (Next.js)
NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api/v1
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id
NEXT_PUBLIC_ENABLE_SUPER_ADMIN=true   # or false to hide the super-admin login

# Backend (bnb-backend/.env)
DATABASE_URL=postgresql://...
JWT_SECRET=your-very-long-secret
JWT_REFRESH_SECRET=your-very-long-refresh-secret
MPESA_CONSUMER_KEY=...
MPESA_CONSUMER_SECRET=...
MPESA_SHORTCODE=...
MPESA_PASSKEY=...
MPESA_CALLBACK_URL=https://your-backend.railway.app/api/v1/payments/callback
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
SMTP_HOST=...
SMTP_PORT=465
SMTP_USER=...
SMTP_PASS=...
AFRICAS_TALKING_API_KEY=...    # for SMS OTP
AFRICAS_TALKING_USERNAME=...
TWILIO_ACCOUNT_SID=...         # alternative SMS provider
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=...
```

### B. Google OAuth — REQUIRED for Google Sign-In to work
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials (Web application)
3. Add your domains to Authorized JavaScript origins and Authorized redirect URIs
4. Copy the Client ID into `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
5. The Google sign-in button only renders when this env var is set

### C. M-Pesa STK Push — REQUIRED for Kenyan payments
1. Register on [Safaricom Daraja](https://developer.safaricom.co.ke/)
2. Create a new app and get Consumer Key/Secret
3. Set up the callback URL pointing to your deployed backend
4. For **production** set `MPESA_ENV=production` in backend env
5. Currently defaults to sandbox — do not process real money until switched

### D. Cloudinary — REQUIRED for image hosting
1. Create a free Cloudinary account at [cloudinary.com](https://cloudinary.com)
2. Get Cloud Name, API Key, and API Secret from the dashboard
3. Set these in the backend `.env`
4. The host wizard currently stores photos as base64 in localStorage until published. After publish the backend should upload them via Cloudinary. Confirm `POST /rooms/:id/images` on the backend accepts a `{ urls: string[] }` body and handles Cloudinary upload.

### E. SMS / OTP Provider — REQUIRED for phone login
Phone OTP login (`/auth/phone/request-otp`) requires either:
- **Africa's Talking** (preferred for Kenya/East Africa): set `AFRICAS_TALKING_API_KEY` and `AFRICAS_TALKING_USERNAME`
- **Twilio**: set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`

Check `bnb-backend/src/controllers/auth-otp.controller.ts` to see which provider is currently wired.

### F. Database — Run migrations before first boot
```bash
cd bnb-backend
npx prisma migrate deploy      # apply all pending migrations
npx prisma db seed              # optional: seed test data
```
Or run the seed script for dev:
```bash
npx ts-node scripts/seed-all-dev.ts
```

### G. Super Admin Account — Create manually
The super-admin login at `/super-admin-login` expects a user with `role = 'super_admin'` in the database.
Use the reset-password script or seed script:
```bash
cd bnb-backend
npx ts-node scripts/reset-password.ts
```

### H. Mobile App (bnb-mobile) — Requires separate build
The React Native / Expo app in `bnb-mobile/` is a separate project.
1. Update `bnb-mobile/src/config/` with your backend URL
2. Run `npx expo start` for development
3. For production: `npx eas build --platform android` (requires EAS account)

### I. Email Notifications — SMTP credentials needed
Booking confirmations and password reset emails won't send until SMTP is configured in the backend.

---

## 🔄 Optional / Nice-to-have (not blocking launch)

| Item | Description |
|------|-------------|
| GPS Coordinates | Host wizard collects city/country but not lat/lng. Add a map picker after launch. |
| Smart Pricing | Checkbox exists in the wizard but the algorithm isn't wired to a data source yet. |
| Review System | Backend routes exist; frontend `/rooms/[id]` review submission form needs testing with real data. |
| Stripe / Card payments | M-Pesa is the primary payment method. Stripe integration stubs exist but aren't activated. |
| Push Notifications | Firebase Cloud Messaging stubs exist in mobile app but FCM keys are not set. |
| AI Chat | `/chat` page UI exists; backend AI model connection requires your own OpenAI API key in `OPENAI_API_KEY`. |

---

## 🚀 Quick Start Checklist

- [ ] Copy `.env.example` → `.env.local` and fill all required values
- [ ] Copy `bnb-backend/.env.example` → `bnb-backend/.env` and fill all required values
- [ ] `cd bnb-backend && npm install && npx prisma migrate deploy`
- [ ] `npm install` (root — frontend)
- [ ] `npm run dev` to test locally
- [ ] Deploy backend to Railway / Render
- [ ] Deploy frontend to Vercel with env vars set
- [ ] Create super-admin account in production DB
- [ ] Test full booking flow end-to-end in staging
