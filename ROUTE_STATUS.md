# ROUTE STATUS — Mira Platform

**Last Updated:** 2026-02-18  
**Status Key:** ✅ Implemented | ⚠️ Partial | ❌ Missing | 🔒 Auth Required

---

## Backend API Routes (`/api/v1/`)

### Authentication (`/api/v1/auth`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| POST | `/auth/register` | ✅ | — | Email/phone registration |
| POST | `/auth/login` | ✅ | — | Returns access + refresh tokens |
| POST | `/auth/login/phone` | ✅ | — | Phone OTP login |
| POST | `/auth/logout` | ✅ | 🔒 | Revokes refresh token |
| POST | `/auth/refresh` | ✅ | — | Refresh access token |
| POST | `/auth/forgot-password` | ✅ | — | Send password reset email |
| POST | `/auth/reset-password` | ✅ | — | Consume reset token |
| GET | `/auth/google` | ✅ | — | Google OAuth redirect |
| GET | `/auth/google/callback` | ✅ | — | Google OAuth callback |
| POST | `/auth/verify-email` | ✅ | — | Email verification |

### Super Admin + Gatekeeper (`/api/v1/auth/super-admin`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| POST | `/super-admin/login` | ✅ | GATEKEEPER | Requires X-Gatekeeper-Auth header |
| POST | `/super-admin/verify-2fa` | ✅ | GATEKEEPER | TOTP verification |
| POST | `/super-admin/logout` | ✅ | GATEKEEPER + SA | |
| GET | `/super-admin/verify-token` | ✅ | GATEKEEPER | |
| GET | `/super-admin/overview` | ✅ | SUPER_ADMIN | Platform stats |
| GET | `/super-admin/users` | ✅ | SUPER_ADMIN | List users (paginated) |
| POST | `/super-admin/users` | ✅ | SUPER_ADMIN | Create user |
| GET | `/super-admin/users/:id` | ✅ | SUPER_ADMIN | Get user detail |
| PUT | `/super-admin/users/:id/password` | ✅ | SUPER_ADMIN | Reset user password |
| DELETE | `/super-admin/users/:id` | ✅ | SUPER_ADMIN | Soft-delete user |
| POST | `/super-admin/users/:id/suspend` | ✅ | SUPER_ADMIN | Suspend user |
| GET | `/super-admin/users/:id/sessions` | ✅ | SUPER_ADMIN | View active sessions |
| DELETE | `/super-admin/users/:id/sessions/:sessionId` | ✅ | SUPER_ADMIN | Revoke session |
| GET | `/super-admin/hosts` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/hosts/:id/approve` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/hosts/:id/suspend` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/properties` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/properties/:id/feature` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/properties/:id/approve` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/properties/:id/suspend` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/bookings` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/bookings/:id/approve` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/bookings/:id/refund` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/transactions/high-value` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/transactions/:id/verify` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/payments` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/audit-logs` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/promotions` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/promotions` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/promotions/:id/assign` | ✅ | SUPER_ADMIN | |
| GET | `/super-admin/media/moderation` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/media/:id/approve` | ✅ | SUPER_ADMIN | |
| POST | `/super-admin/media/:id/reject` | ✅ | SUPER_ADMIN | |

### Hotel & Room Service (`/api/v1/hotel`) — NEW
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/hotel/properties/:id/room-types` | ✅ | — | List room types for property |
| POST | `/hotel/properties/:id/room-types` | ✅ | HOST | Create room type |
| PUT | `/hotel/room-types/:id` | ✅ | HOST | Update room type |
| DELETE | `/hotel/room-types/:id` | ✅ | HOST | Soft-delete room type |
| GET | `/hotel/properties/:id/menu` | ✅ | — | Room service menu |
| POST | `/hotel/properties/:id/menu` | ✅ | HOST | Add menu item |
| PUT | `/hotel/menu/:id` | ✅ | HOST | Update menu item |
| DELETE | `/hotel/menu/:id` | ✅ | HOST | Deactivate menu item |
| GET | `/hotel/orders` | ✅ | STAFF/HOST | View all orders (paginated) |
| POST | `/hotel/orders` | ✅ | CLIENT | Place room service order |
| GET | `/hotel/orders/my` | ✅ | CLIENT | View my orders |
| PUT | `/hotel/orders/:id/status` | ✅ | STAFF/HOST | Update order status |
| GET | `/hotel/properties/:id/minibar` | ✅ | — | View minibar items |
| POST | `/hotel/properties/:id/minibar` | ✅ | HOST | Add minibar item |
| PUT | `/hotel/minibar/:id` | ✅ | HOST | Update minibar item |
| GET | `/hotel/housekeeping` | ✅ | STAFF/HOST | View schedule |
| POST | `/hotel/housekeeping` | ✅ | HOST | Create schedule |
| PUT | `/hotel/housekeeping/:id/status` | ✅ | STAFF | Update status |

### Rooms/Properties (`/api/v1/rooms`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/rooms` | ✅ | — | List rooms |
| GET | `/rooms/:id` | ✅ | — | Room detail |
| POST | `/rooms` | ✅ | HOST | Create room |
| PUT | `/rooms/:id` | ✅ | HOST | Update room |
| DELETE | `/rooms/:id` | ✅ | HOST | Delete room |
| GET | `/rooms/:id/availability` | ✅ | — | Check availability |

### Bookings (`/api/v1/bookings`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/bookings` | ✅ | CLIENT | List my bookings |
| POST | `/bookings` | ✅ | CLIENT | Create booking |
| GET | `/bookings/:id` | ✅ | CLIENT | Booking detail |
| PUT | `/bookings/:id` | ✅ | CLIENT | Update booking |
| DELETE | `/bookings/:id` | ✅ | CLIENT | Cancel booking |

### Payments (`/api/v1/payments`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| POST | `/payments/mpesa/stk-push` | ✅ | CLIENT | Initiate M-Pesa payment |
| POST | `/payments/mpesa/callback` | ✅ | — | M-Pesa webhook |
| GET | `/payments/status/:checkoutRequestId` | ✅ | CLIENT | Check payment status |
| POST | `/payments/refund` | ✅ | SUPER_ADMIN | Initiate refund |

### Subscriptions (`/api/v1/subscriptions`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/subscriptions/plans` | ✅ | — | List available plans |
| POST | `/subscriptions/subscribe` | ✅ | HOST | Subscribe to plan |
| PUT | `/subscriptions/cancel` | ✅ | HOST | Cancel subscription |
| GET | `/subscriptions/my` | ✅ | HOST | View my subscription |

### Host Dashboard (`/api/v1/host`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/host/dashboard` | ✅ | HOST | Dashboard overview |
| GET | `/host/properties` | ✅ | HOST | My properties |
| GET | `/host/bookings` | ✅ | HOST | My bookings |
| GET | `/host/earnings` | ✅ | HOST | Earnings/payouts |
| POST | `/host/properties` | ✅ | HOST | Create property |
| PUT | `/host/properties/:id` | ✅ | HOST | Update property |

### Reviews (`/api/v1/reviews`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/reviews/:roomId` | ✅ | — | Reviews for room |
| POST | `/reviews` | ✅ | CLIENT | Create review |
| PUT | `/reviews/:id` | ✅ | CLIENT | Edit review |

### Chat/Messages (`/api/v1/chat`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| GET | `/chat/conversations` | ✅ | 🔒 | List conversations |
| POST | `/chat/conversations` | ✅ | 🔒 | Start conversation |
| GET | `/chat/conversations/:id/messages` | ✅ | 🔒 | Get messages |
| POST | `/chat/messages` | ✅ | 🔒 | Send message |

### Storage (`/api/v1/storage`)
| Method | Route | Status | Auth | Notes |
|--------|-------|--------|------|-------|
| POST | `/storage/upload` | ✅ | 🔒 | Upload file (Cloudinary/S3) |
| DELETE | `/storage/:id` | ✅ | 🔒 | Delete file |

### Other Routes
| Route | Status | Notes |
|-------|--------|-------|
| `/api/v1/search` | ✅ | Property search with filters |
| `/api/v1/notifications` | ✅ | User notifications |
| `/api/v1/admin` | ✅ | Admin auth and management |
| `/api/v1/marketing` | ✅ | Featured content, promotions |
| `/api/v1/services` | ✅ | Business services |
| `/api/v1/experiences` | ✅ | Experience bookings |
| `/api/v1/intelligence` | ✅ | AI/chatbot routes |
| `/api/v1/addons` | ✅ | Subscription add-ons |
| `/api/v1/provider` | ✅ | Service provider routes |
| `/api/v1/security` | ✅ | Security tickets |
| `/api/v1/ranking` | ✅ | Room ranking/spotlight |
| `/api/v1/support` | ✅ | Support tickets |
| `/api/v1/translation` | ✅ | i18n translations |
| `/api/v1/currency` | ✅ | Currency conversion |
| `/health` | ✅ | Health check |

---

## Frontend Routes (Next.js)

| Route | Status | Auth | Notes |
|-------|--------|------|-------|
| `/` | ✅ | — | Landing page |
| `/explore` | ✅ | — | Room listing/search |
| `/explore/[id]` | ✅ | — | Room detail |
| `/booking/[id]` | ✅ | CLIENT | Booking flow |
| `/checkout` | ✅ | CLIENT | Checkout/payment |
| `/about` | ✅ | — | About page |
| `/careers` | ✅ | — | Careers page |
| `/eco` | ✅ | — | Eco properties |
| `/experiences` | ✅ | — | Experiences |
| `/amenities` | ✅ | — | Amenities guide |
| `/become-owner` | ✅ | — | Host onboarding |
| `/host/*` | ✅ | HOST | Host dashboard |
| `/host/dashboard` | ✅ | HOST | Host overview |
| `/host/properties` | ✅ | HOST | Property management |
| `/host/bookings` | ✅ | HOST | Booking management |
| `/admin/*` | ✅ | ADMIN/SA | Admin dashboard |
| `/admin/login-hidden` | ✅ | GATEKEEPER | Admin login |
| `/admin/users` | ✅ | ADMIN/SA | User management |
| `/admin/properties` | ✅ | ADMIN/SA | Property management |
| `/admin/bookings` | ✅ | ADMIN/SA | Booking management |
| `/admin/audit-logs` | ✅ | SA | Audit logs |
| `/chat` | ✅ | 🔒 | Messaging |
| `/forgot-password` | ✅ | — | Password reset |
| `/accessibility` | ✅ | — | Accessibility page |

---

## Mobile App Screens (React Native / Expo)

| Screen | Status | Notes |
|--------|--------|-------|
| Home | ✅ | |
| Explore/Search | ✅ | |
| Room Detail | ✅ | |
| Booking Flow | ✅ | |
| Payment (M-Pesa) | ✅ | |
| Profile | ✅ | |
| My Bookings | ✅ | |
| Notifications | ✅ | |
| Chat | ✅ | |
| Login/Register | ✅ | |

---

## Known Issues / TODO

1. **Hotel UI (Frontend)** — Room service order UI not yet implemented in web frontend (API is ready)
2. **2FA Enrollment UI** — Frontend 2FA setup flow for admin accounts needs polish
3. **Deep Links (Mobile)** — Verify deep links work for all booking and listing screens
4. **E2E Tests** — Full E2E suite covering all seeded account flows pending
5. **Payout Route** — Manual payout trigger via admin UI not yet implemented
6. **OTP Dev Bypass** — Ensure `DEV_OTP_BYPASS=false` blocks bypass in staging

---

## Integration Status

| Integration | Dev Status | Prod Ready | Notes |
|-------------|-----------|------------|-------|
| M-Pesa STK Push | ✅ Mock | ⚠️ Need prod keys | Sandbox working |
| M-Pesa Callback | ✅ | ⚠️ | Needs HTTPS callback URL |
| Cloudinary | ✅ | ✅ | Configured via env |
| Google Maps | ⚠️ | ⚠️ Need key | Dev toggle available |
| SendGrid Email | ⚠️ | ⚠️ Need key | Mock available in dev |
| Twilio SMS | ⚠️ | ⚠️ Need key | Dev OTP bypass available |
| OpenAI/LLM | ⚠️ | ⚠️ Need key | Chatbot uses mock |
| S3 Storage | ⚠️ | ⚠️ Need key | Fallback to Cloudinary |
| Sentry | ⚠️ | ⚠️ Need DSN | Error tracking |
