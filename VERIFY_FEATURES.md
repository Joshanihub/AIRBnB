#  BnB Production Feature Verification Checklist

This document tracks the "Full CRUD" and "Production Ready" status of all entities. A feature is only marked done when it exists on **Backend, Web, and Mobile** with identical business logic.

## 🏗️ Core Infrastructure
- [x] Shared Data Contract (TypeScript Types)
- [x] Global i18n (EN/ES) - Persistent & Account-synced
- [x] Global Theme (Glassmorphism)
- [x] Auth (Email/Phone OTP/RBAC)
- [x] Security Center (Activity Logs/Device Tracking)

## 🏠 Assets (Stays & Experiences)
- [x] Rooms/Stays: Full CRUD (Web + Mobile Admin)
- [x] Experiences: Full CRUD (Web + Mobile Admin)
- [x] Search: Case-insensitive, Partial Match, Paginated
- [x] Filtering: Price, Capacity, Amenities
- [x] Discovery: Proximity-based Haversine sorting

## 📅 Bookings & Logic
- [x] Create Booking (Atomic Transaction)
- [x] Update Booking (Conflict-aware + Price Recalc)
- [x] Soft Delete (Archiving)
- [ ] Booking Modification Flow (Mobile UI)

## 💰 Financials
- [x] M-Pesa STK Push Integration
- [x] Payment Success Callbacks (Idempotent)
- [x] Automated Invoice Generation (PDFkit)
- [x] Downloadable Invoices (Web + Mobile)
- [x] Admin Payment Ledger

## 📣 Marketing & Growth
- [ ] Offers & Discounts (Single-use / Sign-up)
- [ ] Referral System (Codes + Rewards)
- [ ] Subscriptions (Tiered Access)

## 🔔 Communications
- [x] In-app Notifications (Sync'd read/unread)
- [x] Deep-link Navigation
- [ ] Push Notification Triggers (FCM)

## 🗺️ Maps & Navigation
- [x] Interactive Leaflet/OSM (Web)
- [x] Google Maps Integration (Mobile)
- [x] In-App Navigation + Background Tracking
- [x] Picture-in-Picture (PiP) Mode
