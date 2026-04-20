const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const pool = require("../db/pool");

function buildToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      fullName: user.full_name
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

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

async function register(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  const { fullName, email, phone, password } = req.body;

  try {
    const [existingUsers] = await pool.execute(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      `INSERT INTO users (full_name, email, phone, password_hash)
       VALUES (?, ?, ?, ?)`,
      [fullName, email, phone, passwordHash]
    );

    const user = {
      id: result.insertId,
      full_name: fullName,
      email,
      phone
    };

    return res.status(201).json({
      success: true,
      message: "Registration successful.",
      data: {
        token: buildToken(user),
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  if (sendValidationErrors(req, res)) {
    return;
  }

  const { email, password } = req.body;

  try {
    const [users] = await pool.execute(
      `SELECT id, full_name, email, phone, password_hash
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    const user = users[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    return res.json({
      success: true,
      message: "Login successful.",
      data: {
        token: buildToken(user),
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getCurrentUser(req, res, next) {
  try {
    const [users] = await pool.execute(
      `SELECT id, full_name, email, phone, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [req.user.id]
    );

    const user = users[0];

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    return res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          fullName: user.full_name,
          email: user.email,
          phone: user.phone,
          createdAt: user.created_at,
          updatedAt: user.updated_at
        }
      }
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
  getCurrentUser
};

