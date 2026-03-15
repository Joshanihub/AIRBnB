import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import * as Sentry from '@sentry/node';
import logger from './utils/logger.js';
import { strictLimiter, generalLimiter, contentSecurityPolicy } from './middleware/security.middleware.js';
import { startSubscriptionWorker } from './workers/subscription-expiry.worker.js';

import authRoutes from './routes/auth.routes.js';
import gatekeeperRoutes from './routes/gatekeeper.routes.js';
import hostRoutes from './routes/host.routes.js';
import superAdminRoutes from './routes/super-admin.routes.js';
import clientRoutes from './routes/client.routes.js';
import roomRoutes from './routes/rooms.routes.js';
import bookingRoutes from './routes/bookings.routes.js';
import paymentRoutes from './routes/payments.routes.js';
import notificationRoutes from './routes/notifications.routes.js';
import adminRoutes from './routes/admin.routes.js';
import adminAuthRoutes from './routes/admin-auth.routes.js';
import marketingRoutes from './routes/marketing.routes.js';
import searchRoutes from './routes/search.routes.js';
import chatRoutes from './routes/chat.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';
import subscriptionRoutes from './routes/subscription.routes.js';
import intelligenceRoutes from './routes/intelligence.routes.js';
import addonRoutes from './routes/addon.routes.js';
import storageRoutes from './routes/storage.routes.js';
import providerRoutes from './routes/provider.routes.js';
import servicesRoutes from './routes/services.routes.js';
import experienceRoutes from './routes/experience.routes.js';
import rankingRoutes from './routes/ranking.routes.js';
import supportRoutes from './routes/support.routes.js';
import translationRoutes from './routes/translation.routes.js';
import currencyRoutes from './routes/currency.routes.js';
import i18nRoutes from './routes/i18n.routes.js';
import hotelRoutes from './routes/hotel.routes.js';
import shareRoutes from './routes/share.routes.js';
import marketplaceRoutes from './routes/marketplace.routes.js';
import unifiedSearchRoutes from './routes/unified-search.routes.js';
import favoritesRoutes from './routes/favorites.routes.js';
import platformRoutes from './routes/platform.routes.js';
import weatherRoutes from './routes/weather.routes.js';
import disputeRoutes from './routes/dispute.routes.js';
import aiRoutes from './routes/ai.routes.js';
import enhancedAIRoutes from './routes/enhanced-ai.routes.js';
import enhancedSubscriptionRoutes from './routes/enhanced-subscription.routes.js';
import enhancedAccessibilityRoutes from './routes/enhanced-accessibility.routes.js';
import enhancedLocalizationRoutes from './routes/enhanced-localization.routes.js';
// import listingWizardRoutes from './routes/listing-wizard.routes.js';
import enhancedChatRoutes, { initializeChatService } from './routes/enhanced-chat.routes.js';
import cloudinaryRoutes from './routes/cloudinary.routes.js';
import listingRoutes from './routes/listing.routes.js';
import enhancedBookingRoutes from './routes/enhanced-booking.routes.js';
import discoveryRoutes from './routes/discovery.routes.js';
import messagingRoutes from './routes/messaging.routes.js';
import adminDashboardRoutes from './routes/admin-dashboard.routes.js';

const app: Application = express();

// Initialize Sentry
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  });
}

// Middleware
// 1. Security First
app.use(helmet());
app.use(contentSecurityPolicy);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// 🌐 Permissive CORS for Development
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL
    : true, // Allow all origins in development
  credentials: true,
  optionsSuccessStatus: 200
};

// 🔧 Trust Proxy for Ngrok - Only trust specific proxies
if (process.env.NODE_ENV === 'production') {
  // In production, only trust specific proxy IPs if needed
  app.set('trust proxy', process.env.TRUSTED_PROXY_IPS ? process.env.TRUSTED_PROXY_IPS.split(',') : false);
} else {
  // In development, be more restrictive - only trust localhost
  app.set('trust proxy', ['127.0.0.1', '::1']);
}

app.use(cors(corsOptions));

// 2. Global Rate Limiting
app.use("/api/", generalLimiter);
app.use("/api/v1/auth", strictLimiter);
app.use("/api/v1/payments", strictLimiter);

// 3. Request Logging & Metadata
app.use((req: Request, res: Response, next: NextFunction) => {
  next();
});

// 4. Background Workers
if (process.env.NODE_ENV !== 'test') {
  startSubscriptionWorker();
}

// 5. Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/enhanced-ai", enhancedAIRoutes);
app.use("/api/v1/enhanced-subscription", enhancedSubscriptionRoutes);
app.use("/api/v1/enhanced-accessibility", enhancedAccessibilityRoutes);
app.use("/api/v1/enhanced-localization", enhancedLocalizationRoutes);
// app.use("/api/v1/listing-wizard", listingWizardRoutes);
app.use("/api/v1/chat", enhancedChatRoutes);
app.use("/api/auth/super-admin/gatekeeper", gatekeeperRoutes);
app.use("/api/v1/auth/super-admin", superAdminRoutes);
app.use("/api/v1/host", hostRoutes);
app.use("/api/v1/client", clientRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/admin", adminAuthRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/marketing", marketingRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/services", servicesRoutes);
app.use("/api/v1/experiences", experienceRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/reviews", reviewsRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);
app.use("/api/v1/intelligence", intelligenceRoutes);
app.use("/api/v1/addons", addonRoutes);
app.use("/api/v1/storage", storageRoutes);
app.use("/api/v1/provider", providerRoutes);
app.use("/api/v1/ranking", rankingRoutes);
app.use("/api/v1/support", supportRoutes);
app.use("/api/v1/translation", translationRoutes);
app.use("/api/v1/currency", currencyRoutes);
app.use("/api/v1/i18n", i18nRoutes);
app.use("/api/v1/hotel", hotelRoutes);
app.use("/api/v1/share", shareRoutes);
app.use("/api/v1/marketplace", marketplaceRoutes);
app.use("/api/v1/unified-search", unifiedSearchRoutes);
app.use("/api/v1/favorites", favoritesRoutes);
app.use("/api/v1/platform", platformRoutes);
app.use("/api/v1/weather", weatherRoutes);
app.use("/api/v1/experiences", experienceRoutes);
app.use("/api/v1/support/disputes", disputeRoutes);
app.use("/api/v1/admin/ai", aiRoutes);
app.use("/api/v1/cloudinary", cloudinaryRoutes);
app.use("/api/v1/listings", listingRoutes);
app.use("/api/v1/bookings", enhancedBookingRoutes);
app.use("/api/v1/discovery", discoveryRoutes);
app.use("/api/v1/messaging", messagingRoutes);
app.use("/api/v1/admin/dashboard", adminDashboardRoutes);

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "UP",
    mode: process.env.NODE_ENV,
    storage: process.env.STORAGE_MODE || 'local',
    payments: process.env.EXTERNAL_PROVIDER_MODE || 'mock'
  });
});

// 6. Error Handlers
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);

  // Send error to Sentry
  Sentry.captureException(err);

  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    code: err.code || 'INTERNAL_ERROR'
  });
});

export default app;
