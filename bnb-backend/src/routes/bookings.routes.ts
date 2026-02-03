import { Router } from 'express';
import * as bookingsController from '../controllers/bookings.controller';
import { createSimpleBooking } from '../controllers/simple-booking.controller';
import authMiddleware from '../middleware/auth.middleware';
import { requireFeature } from '../middleware/subscription.middleware';

const router = Router();

router.get("/my-bookings", authMiddleware, bookingsController.getMyBookings);
router.get("/", authMiddleware, bookingsController.getMyBookings);
router.get("/:id", authMiddleware, bookingsController.getBookingById);

// Gated Features
router.get("/:id/itinerary", authMiddleware, requireFeature('PERSONALIZED_ITINERARY'), bookingsController.getItinerary);
router.post("/simple", authMiddleware, createSimpleBooking);
router.post("/", authMiddleware, bookingsController.createBooking);
router.put("/:id", authMiddleware, bookingsController.updateBooking);
router.delete("/:id", authMiddleware, bookingsController.cancelBooking);

export default router;
