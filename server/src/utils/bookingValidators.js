const { body, param, query } = require("express-validator");
const { isBookableBookingDate, isValidSlot } = require("./constants");

const registerValidation = [
  body("fullName").trim().notEmpty().withMessage("Full name is required."),
  body("email").trim().isEmail().withMessage("A valid email is required."),
  body("phone").trim().notEmpty().withMessage("Phone number is required."),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long.")
];

const loginValidation = [
  body("email").trim().isEmail().withMessage("A valid email is required."),
  body("password").notEmpty().withMessage("Password is required.")
];

const createBookingValidation = [
  body("bookingDate")
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("Booking date must be in YYYY-MM-DD format.")
    .bail()
    .custom((value) => {
      if (!isBookableBookingDate(value)) {
        throw new Error("Only today and future dates can be booked.");
      }
      return true;
    }),
  body("startTime")
    .matches(/^\d{2}:\d{2}:\d{2}$/)
    .withMessage("Start time must be in HH:MM:SS format."),
  body("endTime")
    .matches(/^\d{2}:\d{2}:\d{2}$/)
    .withMessage("End time must be in HH:MM:SS format."),
  body("contactName").trim().notEmpty().withMessage("Contact name is required."),
  body("contactEmail")
    .trim()
    .isEmail()
    .withMessage("A valid contact email is required."),
  body("contactPhone")
    .trim()
    .notEmpty()
    .withMessage("Contact phone number is required."),
  body("notes")
    .optional({ values: "falsy" })
    .isLength({ max: 500 })
    .withMessage("Notes must be 500 characters or fewer."),
  body().custom((value) => {
    if (!isValidSlot(value.startTime, value.endTime)) {
      throw new Error("The selected time slot is not valid.");
    }
    return true;
  })
];

const slotQueryValidation = [
  query("date")
    .isISO8601({ strict: true, strictSeparator: true })
    .withMessage("Date must be in YYYY-MM-DD format.")
];

const cancelBookingValidation = [
  param("id").isInt({ min: 1 }).withMessage("Booking id must be a positive integer.")
];

module.exports = {
  registerValidation,
  loginValidation,
  createBookingValidation,
  slotQueryValidation,
  cancelBookingValidation
};
