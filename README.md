# Hearth Platform

**Hearth** is a modern short-term rental platform for Kenya, powered by a lean, secure, and scalable architecture.

## Product Identity

- **Hearth** — Official product name and customer-facing brand
- **Mira** — Hearth's AI-powered project assistant
- **AIRBnB** — GitHub repository and local folder name (unchanged)

## Current Architecture

Hearth uses a **Neon + Prisma + JWT** stack with a clean separation between web, mobile, and backend services:

### Database & ORM
- **Neon Postgres** — Serverless PostgreSQL database with built-in connection pooling
- **Prisma 7.10.1** with `@prisma/adapter-neon` — Type-safe ORM with Neon serverless adapter
- Database migrations managed via Prisma Migrate

### Authentication
- **JWT tokens** stored in `localStorage` (web) and secure storage (mobile)
- Token-based authentication with session verification
- Role-based access control (CLIENT, HOST, ADMIN, STAFF, GATEKEEPER, SUPER_ADMIN)

### Backend
- **Node.js v22** with **Express** framework
- TypeScript-first for type safety
- Privileged server operations only:
  - `/health` — Health check endpoint
  - `/api/v1/auth/*` — Authentication and profile routes
  - `/api/v1/cloudinary/*` — Secure upload signatures
  - `/api/v1/payments/*` — Payment processing with M-Pesa integration
  - `/api/v1/rooms/*` — Room management and AI-powered search
  - `/api/v1/bookings/*` — Booking management
  - `/api/v1/admin/*` — Admin operations

### Frontend
- **Next.js 16.4.5** (App Router) with React 19
- TypeScript for type safety
- Tailwind CSS with custom Hearth brand design system
- AI-powered features via Mistral AI and OpenAI
- Real-time features with Socket.io

### Mobile
- **React Native** with Expo
- Shared authentication with web platform
- Secure token storage with Expo SecureStore

## Brand Colors

- **Primary Orange**: `#FF5A1F` — Main brand color
- **Hover Orange**: `#E04A0F` — Interactive states
- Design tokens centralized in `src/styles/tokens.ts` and `tailwind.config.js`

## Getting Started

### Prerequisites

- Node.js v22+
- Neon database account
- Prisma CLI

### Environment Variables

Create `.env.local` in the project root:

```bash
# Database
DATABASE_URL="postgresql://[user]:[password]@[host]/[database]?sslmode=require"
DIRECT_URL="postgresql://[user]:[password]@[host]/[database]?sslmode=require"

# JWT Authentication
JWT_SECRET="your-secure-jwt-secret"
JWT_EXPIRES_IN="7d"

# AI Providers (Optional - for AI features)
OPENAI_API_KEY="your-openai-api-key"
ANTHROPIC_API_KEY="your-anthropic-api-key"
AI_PROVIDER="openai" # or "anthropic"

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Payment (M-Pesa)
MPESA_CONSUMER_KEY="your-mpesa-consumer-key"
MPESA_CONSUMER_SECRET="your-mpesa-consumer-secret"
MPESA_SHORTCODE="your-shortcode"
MPESA_PASSKEY="your-passkey"

# Google OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### Installation

Install dependencies for all services:

```bash
# Root (frontend)
npm install

# Backend
cd bnb-backend && npm install

# Mobile
cd ../bnb-mobile && npm install
```

### Database Setup

1. **Set up Neon database**:
   - Create account at [neon.tech](https://neon.tech)
   - Create a new project
   - Copy connection string to `DATABASE_URL` in `.env.local`

2. **Run Prisma migrations**:
   ```bash
   cd bnb-backend
   npm run prisma:migrate:deploy
   npx prisma generate
   ```

3. **Seed test users** (development only):
   ```bash
   npm run seed:dev-users
   ```

### Running Locally

Start all services:

```bash
# Frontend (port 3000)
npm run dev

# Backend (port 4000)
cd bnb-backend && npm run dev

# Mobile
cd bnb-mobile && npm start
```

Or start all services at once (Windows):
```bash
npm run dev:all
```

## Available Commands

### Frontend

```bash
npm run dev              # Start development server
npm run build            # Production build
npm run start            # Start production server
npm run type-check       # TypeScript type checking
npm run lint             # ESLint code linting
npm test                 # Run Vitest unit tests
npm run test:coverage    # Run tests with coverage
```

### Backend

```bash
npm run dev              # Start development server with hot reload
npm run build            # Compile TypeScript to JavaScript
npm run start            # Start production server
npm run type-check       # TypeScript type checking
npm test                 # Run integration tests
npm run seed:dev-users   # Seed development test users
```

### Mobile

```bash
npm start                # Start Expo development server
npm run android          # Run on Android emulator/device
npm run ios              # Run on iOS simulator/device
npm run web              # Run in web browser
npm run type-check       # TypeScript type checking
```

## Project Structure

```
c:\Dev\AIRBnB\
├── src/                      # Frontend source (Next.js)
│   ├── app/                  # App Router pages and API routes
│   ├── components/           # React components
│   ├── lib/                  # Utilities and helpers
│   ├── hooks/                # Custom React hooks
│   ├── services/             # API services
│   └── styles/               # Global styles and design tokens
├── bnb-backend/              # Backend service (Node.js + Express)
│   ├── src/
│   │   ├── controllers/      # Route controllers
│   │   ├── services/         # Business logic
│   │   ├── middleware/       # Express middleware
│   │   ├── routes/           # API routes
│   │   └── config/           # Configuration
│   ├── prisma/               # Prisma schema and migrations
│   └── tests/                # Integration tests
├── bnb-mobile/               # Mobile app (React Native + Expo)
│   ├── src/
│   │   ├── screens/          # Mobile screens
│   │   ├── components/       # React Native components
│   │   ├── services/         # API services
│   │   └── hooks/            # Custom hooks
│   └── app.json              # Expo configuration
└── docs/                     # Documentation
```

## Testing

### Frontend Tests

```bash
npm test                 # Run all tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
```

Current test status:
- ✅ Smoke tests passing (4/4)
- ✅ TypeScript compilation clean
- ⚠️ 1 pre-existing test failure (unrelated to Phase A)

### Backend Tests

```bash
cd bnb-backend
npm test                 # Run integration tests (requires running server)
npm run type-check       # TypeScript compilation
```

Current test status:
- ✅ TypeScript compilation clean
- ⚠️ Integration tests require running server + database

### Mobile Tests

```bash
cd bnb-mobile
npm run type-check       # TypeScript type checking
```

Current test status:
- ⚠️ 172 pre-existing TypeScript errors (legacy code)

## Deployment

### Vercel (Frontend)

The frontend is configured for Vercel deployment:

1. Connect repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

Configuration in `vercel.json`

### Backend Deployment

Backend can be deployed to any Node.js hosting service:

- Heroku
- Railway
- Render
- AWS Elastic Beanstalk
- Google Cloud Run

Requirements:
- Node.js v22+
- Environment variables configured
- Database connection (Neon Postgres)

Apply pending Prisma migrations explicitly as a controlled release step before deploying
the backend. From `bnb-backend`, run `npm run prisma:migrate:deploy` with the intended
deployment database credentials, then deploy the application. Do not rely on application
startup to apply migrations.

## AI Features

Hearth includes AI-powered features via **Mira**, the intelligent assistant:

1. **Natural Language Search** — Search properties using conversational queries
2. **Booking Assistant** — AI chatbot for property questions
3. **Availability Insights** — Smart availability analysis and recommendations
4. **Intelligent Assistant** — General travel and booking assistance

All AI endpoints include:
- Rate limiting (20 requests/hour per authenticated user)
- Input validation and sanitization
- Prompt injection protection
- Maximum prompt length (2000 characters)

## Security Features

- JWT-based authentication with secure token storage
- Rate limiting on AI endpoints to prevent abuse
- Input validation with Zod schemas
- Prompt injection protection for AI features
- Secure password hashing (bcrypt)
- CORS configuration
- Helmet.js security headers

## Contributing

1. Create a feature branch from `main`
2. Make changes and test thoroughly
3. Ensure `npm run type-check` passes (frontend and backend)
4. Run tests: `npm test`
5. Commit with conventional commit messages (feat:, fix:, docs:, etc.)
6. Push to remote and create pull request

## Protected Implementations

The following implementations are complete and must not be modified:

- ✅ Neon database integration
- ✅ Prisma 7.10.1 + @prisma/adapter-neon configuration
- ✅ JWT authentication system
- ✅ Node.js v22 upgrade
- ✅ Vercel deployment configuration
- ✅ E2E authentication tests

## Known Issues

See `docs/implementation/BASELINE_VERIFICATION.md` for complete list of pre-existing issues tracked separately from new development work.

## License

Proprietary - All rights reserved

## Support

For questions or issues, contact the development team or create an issue in the repository.

---

**Hearth** — Modern rentals, powered by intelligent technology.
