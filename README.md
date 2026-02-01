# AIRBnB Clone - Full Stack Application

A modern, full-featured vacation rental platform built with Next.js, React Native, and Node.js.

## 🏗️ Architecture

- **Frontend (Web)**: Next.js 16 with TypeScript, Tailwind CSS
- **Frontend (Mobile)**: React Native with Expo
- **Backend**: Node.js, Express, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with refresh tokens
- **Real-time**: Socket.io
- **Deployment**: Docker with docker-compose

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### Development Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd AIRBnB
```

2. **Install dependencies**
```bash
# Frontend
npm install

# Backend
cd bnb-backend
npm install

# Mobile (optional)
cd ../bnb-mobile
npm install
```

3. **Environment Setup**
```bash
# Copy environment template
cp .env.example .env.local

# Edit with your configuration
```

4. **Database Setup**
```bash
cd bnb-backend
npx prisma migrate dev
npx prisma generate
npm run seed-subscriptions
```

5. **Start Development Servers**
```bash
# Backend (Terminal 1)
cd bnb-backend
npm start

# Frontend (Terminal 2)
cd ..
npm run dev

# Mobile (Terminal 3 - Optional)
cd bnb-mobile
npx expo start
```

## 🐳 Docker Deployment

### Production Deployment
```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Services Included
- **Frontend**: Port 3000
- **Backend API**: Port 5000
- **PostgreSQL**: Port 5432
- **Redis**: Port 6379
- **Nginx**: Ports 80, 443 (reverse proxy)

## 📱 Mobile App

The React Native mobile app can be run using Expo:

```bash
cd bnb-mobile
npx expo start

# Scan QR code with Expo Go app
# Or run on simulator:
npx expo start --ios
npx expo start --android
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/bnb_db"
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
NODE_ENV=development
PORT=5000
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

### Database
This project uses PostgreSQL ONLY. No SQLite or other databases are supported.

## 🏢 Features

### Core Features
- ✅ User Authentication (JWT)
- ✅ Property Listings & Search
- ✅ Booking Management
- ✅ Payment Integration (M-Pesa mock)
- ✅ Admin Dashboard
- ✅ Real-time Notifications
- ✅ Review System
- ✅ Subscription Plans

### Advanced Features
- ✅ Smart Stay Intelligence™
- ✅ Advanced Search Filters
- ✅ Price Drop Alerts
- ✅ Personalized Itineraries
- ✅ Loyalty Rewards
- ✅ Multi-role Support (Admin/Client)

## 📊 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/register` - User registration
- `POST /api/v1/auth/refresh-token` - Token refresh

### Properties
- `GET /api/v1/rooms` - List properties
- `GET /api/v1/rooms/:id` - Get property details
- `POST /api/v1/rooms` - Create property (Admin)

### Bookings
- `GET /api/v1/bookings` - List bookings
- `POST /api/v1/bookings` - Create booking
- `PUT /api/v1/bookings/:id` - Update booking

### Admin
- `GET /api/v1/admin/stats` - Dashboard statistics
- `GET /api/v1/admin/clients` - Manage clients
- `GET /api/v1/admin/expenses` - Manage expenses

## 🔒 Security Features

- Rate limiting (express-rate-limit)
- Helmet.js for security headers
- CORS configuration
- Input validation with Zod
- JWT token management
- Role-based access control

## 🧪 Testing

```bash
# Backend tests
cd bnb-backend
npm test

# Test coverage
npm run test:coverage
```

## 📦 Deployment

### Vercel (Frontend)
1. Connect repository to Vercel
2. Set environment variables
3. Deploy automatically on push

### Railway/Heroku (Backend)
1. Connect repository
2. Set PostgreSQL addon
3. Configure environment variables
4. Deploy

### Docker Production
```bash
# Build for production
docker-compose -f docker-compose.prod.yml up -d
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the API endpoints section

---

**Built with ❤️ using Next.js, React Native, and Node.js**
