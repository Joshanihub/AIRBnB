const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const { role } = require("../middleware/role.middleware");
const bookingsController = require("../controllers/bookings.controller");

router.get("/", auth, bookingsController.getUserBookings);
router.get("/my-bookings", auth, bookingsController.getUserBookings);
router.post("/", auth, bookingsController.createBooking);
router.patch("/:id/status", auth, role("admin"), bookingsController.updateBookingStatus);
router.patch("/:id/archive", auth, role("admin"), bookingsController.archiveBooking);
router.get("/archives", auth, role("admin"), bookingsController.getArchivedBookings);
router.patch("/:id/navigation", auth, bookingsController.updateNavigationStatus);

module.exports = router;
