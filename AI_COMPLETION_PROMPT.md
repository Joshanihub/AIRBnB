# 🏡 AIRBnb Platform — Comprehensive AI Completion Prompt

> **About Airbnb's Business Model (Your question answered first)**
>
> Airbnb does NOT charge users subscription fees. They make money through a **service fee model**:
> - **Guests pay** 14–16% service fee on top of the nightly price
> - **Hosts pay** 3% (split-fee model) or 15.5% (single-fee model) from each payout
> - **Experiences/Services** carry the same fee structure
> - No subscriptions. No listing fees. No monthly charges.
>
> **For YOUR platform**, this is already configured in the codebase. Like the right hand holding the cup (the platform infrastructure) and the left hand holding the burger (the fee engine), both work together without the user noticing the effort. Revenue flows naturally from every transaction.

---

## 🎯 MASTER PROMPT — Use this with any AI assistant to continue building

```
You are a senior full-stack engineer continuing development of "AIRBnb", a complete Airbnb-clone 
platform built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and a Node.js/Express 
backend with Prisma + PostgreSQL. The project is at c:/Dev/AIRBnB.

## TECH STACK
- Frontend: Next.js 14 App Router, TypeScript, Tailwind CSS, Framer Motion
- Backend: Node.js/Express, Prisma ORM, PostgreSQL (bnb-backend/)
- Auth: JWT + Google OAuth (via backend)
- Payments: M-Pesa (Daraja API) + Stripe/card
- Maps: Mapbox GL + Google Places Autocomplete
- Images: Cloudinary
- Mobile: React Native / Expo (bnb-mobile/)
- Design system: Custom tokens (bnb-dark, bnb-cream, bnb-accent=#EB5E28, bnb-silver)
- All pages are dark-themed with glass-panel utility class

## WHAT EXISTS (already built end-to-end)

### Core Platform
- Home page (/) with hero, nearby properties, experiences, services sections
- Location search modal with real-time detection
- Search results page (/search) with split list+map view, price pins on map, filters, pagination
- Room detail page (/rooms/[id]) with full gallery, booking widget, reviews, host info, Smart Stay Intelligence
- Experiences page (/experiences) and experience detail (/experiences/[id])
- Services page (/services) and service detail (/services/[id])

### Authentication
- Login page with Google OAuth + email/password
- Register with Community Commitment flow
- Forgot/reset password
- JWT middleware, role-based access (guest, host, admin, super_admin)

### Booking Flow (End-to-End)
- Checkout page (/checkout/[id]) with date selection, guest count, price breakdown
- Payment page (/checkout/payment/[id]) with M-Pesa + card options
- Booking confirmation (/checkout/success)
- My bookings page (/my-bookings) with booking management
- Booking itinerary (/my-bookings/[id]/itinerary)

### Host Dashboard
- Host homes management (/host/homes) — Published/Draft tabs, Edit/Remove/Publish/Unpublish
- Listing creation wizard (/host/homes/create) — 6-step wizard
- Host calendar (/host/calendar)
- Host pricing (/host/pricing)

### Account Settings (all tabs functional)
- Personal info, login & security, privacy, notifications
- Taxes, payments (M-Pesa + card), payouts, service fee settings, donations
- Languages & currency (50+ languages, 40+ currencies)
- Travel for work, professional hosting tools

### Profile
- User profile page with reviews, connections, trips
- Edit profile, wishlists, saved items

### Admin & Super Admin
- Full admin dashboard with analytics, users, bookings, reviews, security, settings
- Super admin with separate auth, full platform oversight

### Content Pages (all with full content)
- /about — Our Vision & company story
- /careers — Job listings
- /press — Press kit
- /eco — Sustainability & eco-friendly homes
- /accessibility — Disability support
- /security — Trust & safety
- /status — Platform status page
- /newsroom — Press releases and news
- /aircover — AirCover for guests and hosts
- /anti-discrimination — Non-discrimination policy
- /gift-cards — Gift card purchase flow
- /legal/privacy — Privacy policy
- /legal/terms — Terms of service
- /support — Help Center with ticket submission, safety reports
- /pricing — Smart Pricing AI page
- /subscription — Subscription management

### Footer
- Upper section: Platform / Hosting Solutions / Company / Support & Legal columns
- Lower section: Support / Hosting / AIRBnb columns (exact Airbnb match)
- Bottom bar: © 2026 AIRBnb, Inc. · Privacy · Terms · Your Privacy Choices + Language/Currency selectors
- Newsletter subscription, social links, payment partner logos

## WHAT STILL NEEDS BUILDING

### 1. LISTING CREATION WIZARD — Expand to Full 16 Steps
The current wizard has 6 steps. Expand to match Airbnb's 16-step flow:
- Step 1: Which of these best describes your place? (full icon grid: House, Apartment, Barn, Bed & breakfast, Boat, Cabin, Camper/RV, Casa particular, Castle, Cave, Container, Cycladic home, Dammuso, Dome, Earth home, Farm, Guesthouse, Hotel, Houseboat, Kezhan, Minsu, Riad, Ryokan, Shepherd's hut, Tent, Tiny home, Tower, Treehouse, Trullo, Windmill, Yurt)
- Step 2: What type of place? (Entire place / A room / Shared room in hostel)
- Step 3: Location with map (address form + Mapbox map with draggable pin)
- Step 4: Address confirmation (country/region, street, unit, city)
- Step 5: Is the pin in the right spot? (interactive map pin adjustment)
- Step 6: Share basics (guests, bedrooms, beds, bathrooms — with +/- counters)
- Step 7: Step 2 milestone screen "Make your place stand out"
- Step 8: Amenities (Guest favorites + Standout + Safety items)
- Step 9: Photo upload (drag-reorder, min 5 photos, cover photo, reject < 50KB)
- Step 10: Title (50-char limit, no all-caps validation)
- Step 11: Highlights (Peaceful / Unique / Family-friendly / Stylish / Central / Spacious)
- Step 12: Description (auto-generated from highlights, editable)
- Step 13: Booking settings (Approve first 5 / Instant Book)
- Step 14: Weekday base price (min $10 USD / KES equivalent)
- Step 15: Weekend premium (slider + price breakdown)
- Step 16: Discounts (New listing 20%, Last-minute 6%, Weekly 10%, Monthly 15%)
- Step 17: Safety details (hosting as individual/business, security cameras, noise monitors, weapons)
- Final: "Create listing" button

Draft saving: Auto-save every step to backend. Show in /host/homes as "In progress" with created date.

### 2. MAP SEARCH — Real Mapbox Integration
The /search page has the structure. Complete with real Mapbox:
- Replace the static price pin layout with real lat/lng coordinates from room data
- Rooms must have lat/lng in database (add migration)
- Clicking a price pin shows room popup card
- Map auto-centers on search location
- "Centered on [City]" label shows current map center
- Zoom in/out moves pins accordingly

### 3. CONFIRM AND PAY PAGE — Full Implementation
Path: /checkout/[id] currently exists. Enhance with:
```
Section 1: Payment method
  - M-PESA phone number input (Safaricom format: 07XX XXX XXX)
    → On submit: call Daraja STK Push API, show "Check your phone" prompt
    → Poll for confirmation, show success/failure
  - Credit/Debit card (Stripe Elements iframe)
    → Visa, Mastercard supported
    
Section 2: Add profile photo (if not set — required before booking)

Section 3: Review your reservation
  - Property thumbnail + name + rating + Superhost badge
  - Free cancellation notice (if applicable, "Cancel before [date] for a full refund")
  - Dates + Guests (with Change links)
  - Price details:
    X nights × KSh [price] = KSh [subtotal]
    Cleaning fee: KSh [amount]
    Service fee (14.1%): KSh [calculated]
    Total: KSh [grand total]
  - "Rare find! This place is usually booked" banner (if occupancy > 85%)
  - "You won't be charged yet" notice under Reserve button
  - "Report this listing" link

After payment:
  - Redirect to /checkout/success with booking ID
  - Send confirmation email to guest
  - Send notification to host
```

### 4. ROOM DETAIL PAGE — Airbnb-style Enhancements
- Photo grid: Show "Show all photos" button that opens fullscreen gallery modal
- Add "Photos / Amenities / Reviews / Location" tab navigation (sticky on scroll)  
- Show "Rare find! This place is usually booked" badge when high demand
- "Free cancellation before [date]" in booking sidebar
- Show full amenity list modal (40+ amenities) when "Show all X amenities" clicked
- "Where you'll be" map section with exact location revealed after booking
- Host profile with Co-hosts listed
- "Things to know" section: Cancellation policy / House rules / Safety & property
- "How reviews work" modal link

### 5. PROFILE & ACCOUNT PAGES

#### User Profile (/profile/[id] — public view):
- Photo, name, Superhost badge, years on platform
- About me section
- Past trips / Reviews I've written / Reviews from others
- Connections
- Listings (if host)
- "Message [name]" button

#### Account Settings — Complete these tabs:
- Login & security: "Shared access" tab — invite team members with role permissions
- Privacy: All toggles functional (read receipts, search engine indexing, review privacy)
- Notifications: All 12+ notification channels editable with ON/OFF toggle that saves to backend
- Taxes: Add tax info form (country-specific), VAT ID form
- Payments > Payouts: Bank transfer form (bank name, account number, sort code), M-Pesa number
- Payments > Service fee: Single fee vs Split fee toggle with live calculation example
- Payments > Donations: Percentage slider (0-100%), pause/resume toggle, show impact stories
- Languages & currency: Functional selectors that persist to user profile in backend
- Travel for work: Work email verification flow
- Professional hosting tools: Custom URL creator with availability check + copy button

### 6. HOST DASHBOARD ENHANCEMENTS

#### Today Tab (/host/today):
- "You have X upcoming reservations" summary
- Upcoming check-ins (name, photo, dates, listing)
- Upcoming check-outs
- Action needed items (unread messages, pending reviews to write)
- Earnings summary this month

#### Messages (/messaging):
- Thread list with unread count
- Full conversation view with real-time messages
- Booking context sidebar (when message is linked to a booking)
- "Archived" tab
- Message settings (auto-response, quick replies)

#### Listings Tab (/host/listings):
- Already built in /host/homes — add stats per listing:
  - Occupancy rate this month
  - Total earnings
  - Response rate
  - Next upcoming booking

### 7. EXPERIENCES & SERVICES — Detail Pages

#### Experience Detail (/experiences/[id]):
- Full photo gallery
- Host information
- Date/time picker (specific slots, not date range)
- Group size selector
- "Popular" / "Original" / "Airbnb Original" badges
- Minimum booking requirement (e.g., "Minimum KSh 15,000 to book")
- Meeting point map
- What to bring section
- Language offered
- Reviews with rating breakdown

#### Service Detail (/services/[id]):
- Same as experience but with:
- Whether service is mobile (comes to guest's location)
- Service duration
- Per-person pricing
- Booking calendar for available slots

### 8. COMMUNITY FORUM (/community or /chat)
- Category list (General, Hosting Tips, Travel Stories, Safety, Platform Feedback)
- Thread list with reply counts, last activity
- Create new thread form
- Reply to thread
- Upvote/downvote posts
- User badges (Superhost, Verified, New Member)

### 9. REVIEWS SYSTEM — Enhancements
- After checkout + check-out date passes: prompt guest to review
- After guest reviews: prompt host to review guest
- Both reviews hidden until both parties submit OR 14 days pass
- Review categories: Cleanliness, Accuracy, Check-in, Communication, Location, Value
- Star rating per category
- Text review (min 10 chars)
- Host can reply to reviews
- "How reviews work" info modal

### 10. NOTIFICATIONS SYSTEM
- Bell icon in navbar with unread count badge
- Notification types: New booking, Booking confirmed, Check-in reminder (24h before), 
  Review prompt, Message received, Payout processed, Safety alert, Price suggestion
- Mark as read individually or "Mark all read"
- Push notifications (PWA service worker already in public/sw.js)

### 11. SEARCH — Smart Filters
- Price range slider (dual handle)  
- Bedrooms: Any / 1 / 2 / 3 / 4 / 5+
- Bathrooms: Any / 1 / 1.5 / 2+
- Property type chips (House, Apartment, Villa, Cabin, etc.)
- Amenities checkboxes (WiFi, Pool, Kitchen, Parking, AC, etc.)
- Instant Book toggle
- Superhost toggle
- Pet-friendly toggle
- "Filter count" badge on Filters button
- "Clear all" resets everything

### 12. LANGUAGE & CURRENCY SYSTEM — Full Implementation
The LanguageSelector and CurrencySelector components exist. Complete:
- 50+ languages with flag emoji + native language name
- 40+ currencies with symbol
- Selection persists to localStorage AND user profile if logged in
- All prices on the platform convert using exchange rate API
- Description translation toggle ("Automatically translate descriptions and reviews")

### 13. INVESTORS PAGE (/investors)
- Company overview with key metrics
- Growth chart (listings, users, bookings over time)
- Team section (founders)
- "Contact investor relations" form

### 14. AIRBNB.ORG EMERGENCY STAYS (/emergency-stays)
- Mission statement for emergency housing
- How to donate (percentage of payout)
- Impact statistics (nights provided, crises helped)
- Photo carousel of disaster response efforts
- FAQ accordion

---

## BUSINESS MODEL (Revenue Generation)

AIRBnb makes money exactly like real Airbnb — NO SUBSCRIPTIONS needed:

### Fee Structure
```
Split Fee (default):
  - Host pays: 3% of booking subtotal  
  - Guest pays: 14.1–16.5% service fee
  → Platform earns ~17-19% per booking

Single Fee (simpler):
  - Host pays: 15.5% per payout
  - Guest pays: $0 service fee (price shown is final)
  → Same platform revenue, cleaner UX

Experience/Service Fee:
  - Host/Provider pays: 20%
  - Guest pays: 0 additional fee
  
Gift Cards:
  - 100% revenue until redeemed

Airbnb.org donations:
  - 100% passed through to emergency housing
```

### Implementation in backend:
- `bookings` table has `platform_fee`, `host_payout`, `guest_total` columns
- Fee calculation happens in `/api/checkout/calculate` endpoint
- Stripe/M-Pesa payment captures full `guest_total`
- Host payout scheduled for 24h after check-in via separate job

---

## FILE STRUCTURE REFERENCE

```
c:/Dev/AIRBnB/
├── src/
│   ├── app/                    # Next.js pages (App Router)
│   │   ├── search/page.tsx     # ✅ Map search results
│   │   ├── rooms/[id]/page.tsx # ✅ Room detail
│   │   ├── experiences/[id]/page.tsx
│   │   ├── services/[id]/page.tsx
│   │   ├── checkout/[id]/page.tsx
│   │   ├── checkout/payment/[id]/page.tsx
│   │   ├── host/homes/page.tsx # ✅ Draft/published management
│   │   ├── host/homes/create/page.tsx # Needs expansion to 16 steps
│   │   ├── profile/page.tsx
│   │   ├── support/page.tsx    # ✅ Full help center
│   │   ├── aircover/page.tsx   # ✅ AirCover page
│   │   ├── newsroom/page.tsx   # ✅ Newsroom
│   │   ├── gift-cards/page.tsx # ✅ Gift cards
│   │   ├── anti-discrimination/page.tsx # ✅
│   │   └── admin/              # Full admin suite
│   ├── components/
│   │   ├── layout/Footer.tsx   # ✅ Full footer with all sections
│   │   ├── layout/Header.tsx
│   │   ├── booking/BookingWidget.tsx
│   │   ├── booking/EnhancedBookingWidget.tsx
│   │   ├── maps/MapboxMap.tsx
│   │   ├── maps/GooglePlacesAutocomplete.tsx
│   │   ├── reviews/DeepReviewSystem.tsx
│   │   └── intelligence/SmartStayIntelligence.tsx
│   ├── hooks/
│   │   ├── useAuth.tsx
│   │   ├── useTranslation.tsx
│   │   ├── useLocationSearch.tsx
│   │   └── useHostingWizard.tsx
│   └── services/
│       ├── api.ts              # Axios instance
│       ├── maps.ts             # MapsService
│       └── contentDistribution.ts
├── bnb-backend/
│   ├── prisma/schema.prisma   # Database schema
│   ├── src/routes/            # All API routes
│   ├── src/controllers/       # Business logic
│   └── src/services/          # Payment, email, etc.
└── bnb-mobile/                # React Native app
```

---

## DESIGN SYSTEM

```css
/* Color tokens */
--bnb-dark:   #1C1B1A   /* Main background */
--bnb-cream:  #F5F0E8   /* Primary text */
--bnb-accent: #EB5E28   /* Orange brand color (exact Airbnb red-orange) */
--bnb-silver: #A8A29E   /* Secondary text */

/* Key utility classes */
.glass-panel { background: rgba(255,255,255,0.03); backdrop-filter: blur(12px); }
.btn-primary { background: #EB5E28; color: white; font-weight: 700; }
.btn-glass { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); }

/* Typography */
/* headings: font-black tracking-tighter */
/* body: text-bnb-silver/60 leading-relaxed */
/* labels: text-[10px] uppercase tracking-[0.2em] font-black */
```

---

## CRITICAL API ENDPOINTS (Backend)

```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/google

GET    /api/rooms                    # List with filters
GET    /api/rooms/featured           # Featured properties
GET    /api/rooms/:id                # Room detail
GET    /api/rooms/:id/booked-dates   # Blocked dates
POST   /api/bookings                 # Create booking
GET    /api/bookings/my              # My bookings

POST   /api/payments/mpesa/initiate  # M-Pesa STK push
POST   /api/payments/mpesa/callback  # M-Pesa callback
POST   /api/payments/stripe          # Card payment

GET    /api/host/properties          # Host's listings
POST   /api/host/properties          # Create property
PATCH  /api/host/properties/:id      # Update property
PATCH  /api/host/properties/:id/publish
PATCH  /api/host/properties/:id/unpublish
DELETE /api/host/properties/:id      # Remove listing

GET    /api/support/help/search      # Help articles
POST   /api/support/tickets          # Submit ticket
POST   /api/support/safety-report    # Safety report

GET    /api/experiences              # List experiences
GET    /api/services                 # List services
GET    /api/search/services          # Search services
```

---

## WHAT TO SAY TO THE AI ASSISTANT TO GET SPECIFIC FEATURES BUILT

### To expand the listing wizard to 16 steps:
"Using the file at src/app/host/homes/create/page.tsx and hook at src/hooks/useHostingWizard.tsx,
expand the listing wizard to the full 16-step Airbnb flow. Add the missing steps: property type 
icon grid (all 31 types), place type selection, map-based address with Mapbox draggable pin, 
photo upload with drag-reorder and size validation, title with 50-char limit and caps validation, 
highlights picker, auto-generated description, instant book toggle, price + weekend premium, 
discounts, and safety details. Persist each step to the backend via PATCH /api/host/properties/:id."

### To complete the M-Pesa payment flow:
"In src/app/checkout/payment/[id]/page.tsx, implement the full M-Pesa Daraja STK Push flow:
1. Show phone number input (validate Safaricom/Airtel Kenya format)
2. On submit: POST to /api/payments/mpesa/initiate with { amount, phone, bookingId }
3. Show 'Check your phone for M-Pesa prompt' loading state
4. Poll GET /api/payments/mpesa/status/:checkoutRequestId every 3 seconds
5. On success: redirect to /checkout/success?bookingId=X
6. On failure: show error with retry option
Also show Stripe card form as alternative payment method."

### To build the real Mapbox search map:
"In src/app/search/page.tsx, replace the static price pin layout with real Mapbox GL JS.
Each room in the API response has lat/lng fields. Render each room as a price pin at its
exact coordinates. Use MapboxMap component from src/components/maps/MapboxMap.tsx.
When a pin is clicked, show a popup card with the room thumbnail, name, price, rating, and
a 'View listing' button. The map should auto-center on the centroid of all returned rooms.
Add a 'Centered on [City]' label in the bottom of the map."

### To add the fullscreen photo gallery to room detail:
"In src/app/rooms/[id]/page.tsx, add a 'Show all photos' button that opens a fullscreen modal
gallery showing all room images in a grid (3 columns on desktop, 1 on mobile). Add a sticky
navigation bar inside the modal: Photos | Amenities | Reviews | Location. Clicking these 
scrolls to the respective section. Also add a tab bar that sticks to the top when user scrolls 
past the gallery on the detail page."

---

## DEPLOYMENT

The app deploys to:
- Frontend: Vercel (see DEPLOYMENT_VERCEL.md)
- Backend: Railway (see DEPLOYMENT_RAILWAY.md)  
- Database: PostgreSQL on Railway
- Media: Cloudinary

Environment variables needed:
- NEXT_PUBLIC_API_URL=https://your-backend.railway.app
- NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=...
- NEXT_PUBLIC_GOOGLE_PLACES_API_KEY=...
- NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=...

---

## FINAL NOTES

This platform is unique because it:
1. Has Smart Stay Intelligence™ — AI that predicts your perfect stay outcome
2. Is Africa-first (KES default, M-Pesa first-class citizen, East Africa locations)
3. Has a full premium dark UI (not Airbnb's light theme — this is distinctive)
4. Has complete admin tooling (super admin, admin, host tools)
5. Is genuinely end-to-end (auth → search → book → pay → review → host → payout)

The business model mirrors Airbnb: no subscriptions, just a take-rate on each booking.
Platform earns ~17% per transaction through split fees. Hosts keep ~97%, guests experience
transparent pricing. Gift cards, sponsored listings, and premium host tools are expansion revenue.

Like Airbnb, the platform works because it holds both the guest's hand (trust, protection, 
easy booking) AND the host's hand (earnings tools, pricing AI, safety coverage) — both at 
the same time.
```

---

*Generated: February 2026 | Project: c:/Dev/AIRBnB | Stack: Next.js 14 + Node.js + PostgreSQL*
