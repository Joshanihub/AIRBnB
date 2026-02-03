import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import logger from './utils/logger';
import { strictLimiter, generalLimiter, contentSecurityPolicy } from './middleware/security.middleware';

import authRoutes from './routes/auth.routes';
import hostRoutes from './routes/host.routes';
import superAdminRoutes from './routes/super-admin.routes';
import clientRoutes from './routes/client.routes';
import roomRoutes from './routes/rooms.routes';
import bookingRoutes from './routes/bookings.routes';
import paymentRoutes from './routes/payments.routes';
import notificationRoutes from './routes/notifications.routes';
import adminRoutes from './routes/admin.routes';
import marketingRoutes from './routes/marketing.routes';
import searchRoutes from './routes/search.routes';
import testRoutes from './routes/test.routes';
import chatRoutes from './routes/chat.routes';
import reviewsRoutes from './routes/reviews.routes';
import subscriptionRoutes from './routes/subscription.routes';
import intelligenceRoutes from './routes/intelligence.routes';
import addonRoutes from './routes/addon.routes';

const app: Application = express();

// 1. Security First
app.use(helmet());
app.use(contentSecurityPolicy);
app.use(express.json({ limit: '10kb' }));

// 🌐 Permissive CORS for Development
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL
    : true, // Allow all origins in development
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// 2. Global Rate Limiting
app.use("/api/", generalLimiter);
app.use("/api/v1/auth", strictLimiter);
app.use("/api/v1/payments", strictLimiter);

// 3. Request Logging & Metadata
app.use((req: Request, res: Response, next: NextFunction) => {
  const sessionId = req.headers['x-test-session-id'];
  if (process.env.DEV_TEST_MODE === 'true' && sessionId) {
    (req as any).test_session_id = sessionId;
  }
  next();
});

// 4. Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/host", hostRoutes);
app.use("/api/v1/super-admin", superAdminRoutes);
app.use("/api/v1/client", clientRoutes);
app.use("/api/v1/rooms", roomRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/marketing", marketingRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/reviews", reviewsRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);
app.use("/api/v1/intelligence", intelligenceRoutes);
app.use("/api/v1/addons", addonRoutes);

// Dev only routes
if (process.env.DEV_TEST_MODE === 'true') {
  app.use("/api/v1/test", testRoutes);
}

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "UP",
    mode: process.env.NODE_ENV,
    storage: process.env.STORAGE_MODE || 'local',
    payments: process.env.EXTERNAL_PROVIDER_MODE || 'mock'
  });
});

// 5. Error Handlers
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    code: err.code || 'INTERNAL_ERROR'
  });
});

export default app;
