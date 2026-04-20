const express = require("express");
const bookingController = require("../controllers/bookingController");
const { requireAuth } = require("../middleware/auth");
const {
  createBookingValidation,
  slotQueryValidation,
  cancelBookingValidation
} = require("../utils/bookingValidators");

const router = express.Router();

router.get("/slots", slotQueryValidation, bookingController.getSlots);
router.post("/", requireAuth, createBookingValidation, bookingController.createBooking);
router.get("/my", requireAuth, bookingController.getMyBookings);
router.patch("/:id/cancel", requireAuth, cancelBookingValidation, bookingController.cancelBooking);

module.exports = router;

