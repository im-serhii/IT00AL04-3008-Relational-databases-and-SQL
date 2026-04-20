const pool = require("../db/pool");
const { SLOT_DEFINITIONS, isFutureBookingDate } = require("../utils/constants");

function formatBookingRow(row) {
  return {
    id: row.id,
    bookingDate: row.booking_date,
    startTime: row.start_time,
    endTime: row.end_time,
    status: row.status,
    contactName: row.contact_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

async function getSlotsForDate(date) {
  const [rows] = await pool.execute(
    `SELECT start_time, end_time
     FROM bookings
     WHERE booking_date = ?
       AND status = 'confirmed'`,
    [date]
  );

  const occupiedSet = new Set(
    rows.map((row) => `${row.start_time}-${row.end_time}`)
  );

  return SLOT_DEFINITIONS.map((slot) => ({
    ...slot,
    status: occupiedSet.has(`${slot.startTime}-${slot.endTime}`)
      ? "occupied"
      : "available"
  }));
}

async function createBooking({
  userId,
  bookingDate,
  startTime,
  endTime,
  contactName,
  contactEmail,
  contactPhone,
  notes
}) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existingSlotRows] = await connection.execute(
      `SELECT id
       FROM bookings
       WHERE booking_date = ?
         AND start_time = ?
         AND end_time = ?
         AND status = 'confirmed'
       FOR UPDATE`,
      [bookingDate, startTime, endTime]
    );

    if (existingSlotRows.length > 0) {
      const error = new Error("This slot has already been booked.");
      error.statusCode = 409;
      throw error;
    }

    const [existingUserRows] = await connection.execute(
      `SELECT id
       FROM bookings
       WHERE user_id = ?
         AND booking_date = ?
         AND start_time = ?
         AND end_time = ?
         AND status = 'confirmed'
       FOR UPDATE`,
      [userId, bookingDate, startTime, endTime]
    );

    if (existingUserRows.length > 0) {
      const error = new Error("You already have this booking.");
      error.statusCode = 409;
      throw error;
    }

    const [insertResult] = await connection.execute(
      `INSERT INTO bookings (
         user_id,
         booking_date,
         start_time,
         end_time,
         status,
         contact_name,
         contact_email,
         contact_phone,
         notes
       ) VALUES (?, ?, ?, ?, 'confirmed', ?, ?, ?, ?)`,
      [userId, bookingDate, startTime, endTime, contactName, contactEmail, contactPhone, notes || null]
    );

    const [bookingRows] = await connection.execute(
      `SELECT id, booking_date, start_time, end_time, status, contact_name, contact_email,
              contact_phone, notes, created_at, updated_at
       FROM bookings
       WHERE id = ?`,
      [insertResult.insertId]
    );

    await connection.commit();
    return formatBookingRow(bookingRows[0]);
  } catch (error) {
    await connection.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      error.statusCode = 409;
      error.message = "This slot has already been booked.";
    }

    throw error;
  } finally {
    connection.release();
  }
}

async function getBookingsForUser(userId) {
  const [rows] = await pool.execute(
    `SELECT id, booking_date, start_time, end_time, status, contact_name, contact_email,
            contact_phone, notes, created_at, updated_at
     FROM bookings
     WHERE user_id = ?
     ORDER BY booking_date ASC, start_time ASC, created_at DESC`,
    [userId]
  );

  return rows.map(formatBookingRow);
}

async function cancelBooking({ bookingId, userId }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT id, booking_date, start_time, end_time, status, contact_name, contact_email,
              contact_phone, notes, created_at, updated_at
       FROM bookings
       WHERE id = ?
         AND user_id = ?
       FOR UPDATE`,
      [bookingId, userId]
    );

    const booking = rows[0];

    if (!booking) {
      const error = new Error("Booking not found.");
      error.statusCode = 404;
      throw error;
    }

    if (booking.status === "canceled") {
      const error = new Error("This booking has already been canceled.");
      error.statusCode = 400;
      throw error;
    }

    if (!isFutureBookingDate(booking.booking_date)) {
      const error = new Error("Only future bookings can be canceled.");
      error.statusCode = 400;
      throw error;
    }

    await connection.execute(
      `UPDATE bookings
       SET status = 'canceled'
       WHERE id = ?`,
      [bookingId]
    );

    const [updatedRows] = await connection.execute(
      `SELECT id, booking_date, start_time, end_time, status, contact_name, contact_email,
              contact_phone, notes, created_at, updated_at
       FROM bookings
       WHERE id = ?`,
      [bookingId]
    );

    await connection.commit();
    return formatBookingRow(updatedRows[0]);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  getSlotsForDate,
  createBooking,
  getBookingsForUser,
  cancelBooking
};

