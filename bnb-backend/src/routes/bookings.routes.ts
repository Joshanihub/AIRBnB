import { Router } from 'express';
import * as bookingsController from '../controllers/bookings.controller.js';
import { authenticate as authMiddleware, requireRole } from '../middleware/auth.middleware.js';
import { Role } from '@prisma/client';

const router = Router();

// Guest Routes
router.get("/", authMiddleware, bookingsController.getMyBookings);
router.get("/my-bookings", authMiddleware, bookingsController.getMyBookings);
router.get("/:id", authMiddleware, bookingsController.getBookingById);
router.get("/:id/itinerary", authMiddleware, bookingsController.getItinerary);
router.post("/", authMiddleware, bookingsController.createBooking);
router.post("/:id/cancel", authMiddleware, bookingsController.cancelBooking);

// --- NEW CHECK-IN/OUT ENDPOINTS ---
// Guest confirms their own check-in/out
router.post("/:id/check-in", authMiddleware, requireRole([Role.CLIENT]), bookingsController.checkIn);
router.post("/:id/check-out", authMiddleware, requireRole([Role.CLIENT]), bookingsController.checkOut);

export default router;
