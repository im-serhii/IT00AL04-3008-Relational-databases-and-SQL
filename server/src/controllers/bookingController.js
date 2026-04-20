const { validationResult } = require("express-validator");
const bookingService = require("../services/bookingService");
const { isBookableBookingDate } = require("../utils/constants");

function sendValidationErrors(req, res) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array()
    });
    return true;
  }

  return false;
}

async function getSlots(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  const { date } = req.query;

  try {
    const slots = await bookingService.getSlotsForDate(date);

    return res.json({
      success: true,
      data: {
        date,
        canBook: isBookableBookingDate(date),
        slots
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function createBooking(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  try {
    const booking = await bookingService.createBooking({
      userId: req.user.id,
      bookingDate: req.body.bookingDate,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      contactName: req.body.contactName,
      contactEmail: req.body.contactEmail,
      contactPhone: req.body.contactPhone,
      notes: req.body.notes
    });

    return res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: {
        booking
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyBookings(req, res, next) {
  try {
    const bookings = await bookingService.getBookingsForUser(req.user.id);

    return res.json({
      success: true,
      data: {
        bookings
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function cancelBooking(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  try {
    const booking = await bookingService.cancelBooking({
      bookingId: Number(req.params.id),
      userId: req.user.id
    });

    return res.json({
      success: true,
      message: "Booking canceled successfully.",
      data: {
        booking
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getSlots,
  createBooking,
  getMyBookings,
  cancelBooking
};
