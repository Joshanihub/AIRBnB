import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import * as Sentry from '@sentry/node';
import logger from './utils/logger.js';
import { generalLimiter, strictLimiter, contentSecurityPolicy } from './middleware/security.middleware.js';
import authRoutes from './routes/auth.routes.js';
import oauthRoutes from './routes/oauth.routes.js';
import cloudinaryRoutes from './routes/cloudinary.routes.js';
import paymentRoutes from './routes/payments.routes.js';
import bookingsRoutes from './routes/bookings.routes.js';
import roomsRoutes from './routes/rooms.routes.js';
import usersRoutes from './routes/users.routes.js';
import reviewsRoutes from './routes/reviews.routes.js';
import messagesRoutes from './routes/messages.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import adminRoutes from './routes/admin.routes.js';
import superAdminRoutes from './routes/super-admin.routes.js';
import hostRoutes from './routes/host.js';
import searchRoutes from './routes/search.routes.js';
import favoritesRoutes from './routes/favorites.routes.js';
import experiencesRoutes from './routes/experiences.routes.js';

import subscriptionsRoutes from './routes/subscriptions.routes.js';
import recommendationsRoutes from './routes/recommendations.routes.js';

const app: Application = express();

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
  });
}

app.use(helmet());
app.use(contentSecurityPolicy);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.set(
  'trust proxy',
  process.env.NODE_ENV === 'production'
    ? process.env.TRUSTED_PROXY_IPS?.split(',').map((ip) => ip.trim()).filter(Boolean) || false
    : ['127.0.0.1', '::1'],
);

app.use(
  cors({
    origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : true,
    credentials: true,
    optionsSuccessStatus: 200,
  }),
);

app.use('/api/', generalLimiter);
app.use('/api/v1/auth', strictLimiter);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/oauth', oauthRoutes);
app.use('/api/v1/cloudinary', cloudinaryRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/bookings', bookingsRoutes);
app.use('/api/v1/rooms', roomsRoutes);
app.use('/api/v1/users', usersRoutes);
app.use('/api/v1/reviews', reviewsRoutes);
app.use('/api/v1/search', searchRoutes);
app.use('/api/v1/favorites', favoritesRoutes);
app.use('/api/v1/experiences', experiencesRoutes);
app.use('/api/v1/subscriptions', subscriptionsRoutes);
app.use('/api/v1/messages', messagesRoutes);
app.use('/api/v1/notifications', notificationsRoutes);
app.use('/api/v1/admin', strictLimiter, adminRoutes);
app.use('/api/v1/super-admin', strictLimiter, superAdminRoutes);
app.use('/api/v1/host', hostRoutes);
app.use('/api/v1/recommendations', recommendationsRoutes);

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'UP',
    mode: process.env.NODE_ENV,
    auth: 'prisma-jwt',
    database: 'neon-postgresql',
    legacyBackendRoutes: 'disabled',
  });
});

app.use('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.path} not found`,
    code: 'NOT_FOUND'
  })
})

app.use((req: Request, res: Response) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  Sentry.captureException(err);

  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    code: err.code || 'INTERNAL_ERROR',
  });
});

export default app;
