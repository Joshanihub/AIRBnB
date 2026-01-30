# BnB Project Completion Map

| Feature | Category | Status | Tasks |
| :--- | :--- | :--- | :--- |
| Auth (Email/Phone/OTP) | Core | Complete | Hardened with rate limiting. Biometric login on mobile pending parity. |
| Stays Discovery | Guest | Complete | Web + Mobile parity achieved. |
| Smart Home Controls | Guest | Complete | UI + DB sync implemented. Real IoT bridge is mocked. |
| Eco-Sustainability | Guest | Complete | Badge logic and tree-planting incentive UI done. |
| Booking Flow | Guest | Partial | Overlap check done. Success redirects need verification. |
| M-Pesa Payments | Finance | Complete | STK Push + Callback logic implemented (Mock/Sandbox). |
| Financial Privacy | Admin | Complete | Blur logic + Re-authentication for sensitive data. |
| Asset Management | Admin | Complete | CRUD + 5-image limit + Search parity. |
| Expense Tracking | Admin | Complete | Category filters + auto-recalc implemented. |
| AI Guest Concierge | Admin | Complete | UI + Behavior settings implemented. |
| Subscription Engine | Admin | Complete | Tiered monetization UI + logic implemented. |
| CRM (Clients) | Admin | Complete | Dedupe logic + Auto-sync from bookings. |
| Notifications | Core | Partial | DB storage done. Socket.io/Real-time pending. |
| Background Jobs | Core | Missing | BullMQ + Redis for PDF Invoices & Image Processing. |
| Invoices | Finance | Partial | Record created. PDF generation worker missing. |
| Navigation | Mobile | Complete | Foreground/Background location tracking done. |
| Maps | Web/Mobile | Complete | Lat/Lng storage + Deep links to native maps. |
| Search / Discovery | Guest | Complete | PG_TRGM style partial match logic in backend. |
| SMS / Email | Core | Missing | Africa's Talking / SendGrid adapters. |
| Media Storage | Core | Partial | DB mapping done. S3/Local adapter abstraction missing. |
| Hardening (OWASP) | Security | Complete | Helmet, CSP, Rate Limiting, Audit Logs. |
| Test Sessions | QA | Missing | DEV_TEST_MODE + Teardown scripts. |
| CI/CD | Infra | Missing | GitHub Actions + Docker Prod Config. |

## Required HE STACK-SYNC Actions

1. **Background Jobs**: Setup Redis + BullMQ. Move Invoice PDF generation to worker.
2. **Real-time**: Integrate Socket.io for live notifications (e.g. payment confirmed).
3. **Storage Abstraction**: Service to handle Local (Dev) vs S3 (Prod) for images.
4. **Communication**: Mock adapters for SMS/Email with swap-to-prod docs.
5. **QA Infrastructure**: `DEV_TEST_MODE` implementation and cleanup scripts.
6. **Docker**: Finalize production-ready Dockerfiles.
7. **Parity**: Ensure Mobile has full Payment & Booking history screens.
