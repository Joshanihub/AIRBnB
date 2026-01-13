const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const logger = require("./utils/logger");

const app = express();

// Security Middlewares
app.use(helmet()); // Sets various HTTP headers for security
app.use(express.json({ limit: '10kb' })); // Body parser with payload limit

// CORS configuration - In production, you should restrict this to your frontend domain
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' ? process.env.FRONTEND_URL : '*',
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: "Too many requests from this IP, please try again after 15 minutes"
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

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/rooms", roomsRoutes);
app.use("/api/v1/availability", availabilityRoutes);
app.use("/api/v1/bookings", bookingsRoutes);
app.use("/api/v1/payments", paymentsRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/marketing", marketingRoutes);

app.get("/", (req, res) => {
  res.send("BNB API running 🚀");
});

// Global Error Handler
app.use((err, req, res, next) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  res.status(err.status || 500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message
  });
});

module.exports = app;
