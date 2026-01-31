const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const logger = require("./utils/logger");
const { checkDatabaseConnection } = require("./utils/healthCheck");

const app = express();

// Security Middlewares
app.use(helmet()); 
app.use(express.json({ limit: '10kb' })); 

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : ['http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: { message: "Too many requests from this IP, please try again after 15 minutes" }
});
app.use("/api/", limiter);

// Routes
const authRoutes = require("./routes/auth.routes");
const roomsRoutes = require("./routes/rooms.routes");
const availabilityRoutes = require("./routes/availability.routes");
const bookingsRoutes = require("./routes/bookings.routes");
const paymentsRoutes = require("./routes/payments.routes");
const adminRoutes = require("./routes/admin.routes");
const marketingRoutes = require("./routes/marketing.routes");
const notificationRoutes = require("./routes/notifications.routes");
const experiencesRoutes = require("./routes/experiences.routes");

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/rooms", roomsRoutes);
app.use("/api/v1/availability", availabilityRoutes);
app.use("/api/v1/bookings", bookingsRoutes);
app.use("/api/v1/payments", paymentsRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/marketing", marketingRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/experiences", experiencesRoutes);

app.get("/", (req, res) => {
  res.send("BNB API running 🚀");
});

// Health check endpoint
app.get("/api/v1/health/db", async (req, res) => {
  const dbConnected = await checkDatabaseConnection();
  if (dbConnected) {
    res.json({ status: "ok", database: "connected" });
  } else {
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

// 404 Handler - Ensure JSON response for all API routes
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
  });
});

module.exports = app;
