const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth.middleware");
const bookingsController = require("../controllers/bookings.controller");

router.post("/", auth, bookingsController.createBooking);
router.patch("/:id/status", auth, bookingsController.updateBookingStatus);

module.exports = router;
