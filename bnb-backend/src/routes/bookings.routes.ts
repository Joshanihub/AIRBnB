import { Router } from 'express';
import * as bookingsController from '../controllers/bookings.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.get("/my-bookings", authMiddleware, bookingsController.getMyBookings);
router.get("/:id", authMiddleware, bookingsController.getBookingById);
router.get("/:id/itinerary", authMiddleware, bookingsController.getItinerary);
router.post("/", authMiddleware, bookingsController.createBooking);

export default router;
