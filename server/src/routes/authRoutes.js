const express = require("express");
const authController = require("../controllers/authController");
const { requireAuth } = require("../middleware/auth");
const { registerValidation, loginValidation } = require("../utils/bookingValidators");

const router = express.Router();

router.post("/register", registerValidation, authController.register);
router.post("/login", loginValidation, authController.login);
router.get("/me", requireAuth, authController.getCurrentUser);

module.exports = router;

