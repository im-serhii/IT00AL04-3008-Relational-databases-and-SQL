USE sauna_booking;

DELETE FROM bookings;
DELETE FROM users;

INSERT INTO users (id, full_name, email, phone, password_hash)
VALUES
  (1, 'Anna Kallio', 'anna@example.com', '+358401112233', '$2a$10$Gl2UvUghoPtJY7nTjZ5udOlNd9i7RTzp7s4fwUN.SQ8WHjiIgivqa'),
  (2, 'Mika Virtanen', 'mika@example.com', '+358409998877', '$2a$10$NkRw/SDMU80Pbo/twEJULODXl6e8Pr/8jr5.P.Tv9irbTFrjrQvzW'),
  (3, 'Laura Niemi', 'laura@example.com', '+358405551010', '$2a$10$Gl2UvUghoPtJY7nTjZ5udOlNd9i7RTzp7s4fwUN.SQ8WHjiIgivqa'),
  (4, 'Oskari Laine', 'oskari@example.com', '+358405551011', '$2a$10$Gl2UvUghoPtJY7nTjZ5udOlNd9i7RTzp7s4fwUN.SQ8WHjiIgivqa'),
  (5, 'Emilia Salonen', 'emilia@example.com', '+358405551012', '$2a$10$Gl2UvUghoPtJY7nTjZ5udOlNd9i7RTzp7s4fwUN.SQ8WHjiIgivqa'),
  (6, 'Juha Korhonen', 'juha@example.com', '+358405551013', '$2a$10$Gl2UvUghoPtJY7nTjZ5udOlNd9i7RTzp7s4fwUN.SQ8WHjiIgivqa');

INSERT INTO bookings (
  user_id,
  booking_date,
  start_time,
  end_time,
  status,
  contact_name,
  contact_email,
  contact_phone,
  notes
)
WITH RECURSIVE seed_window AS (
  SELECT
    DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 3 HOUR)) AS start_date,
    STR_TO_DATE(
      CONCAT(YEAR(DATE(DATE_ADD(UTC_TIMESTAMP(), INTERVAL 3 HOUR))), '-08-31'),
      '%Y-%m-%d'
    ) AS end_date
),
summer_dates AS (
  SELECT start_date AS booking_date
  FROM seed_window
  WHERE start_date <= end_date

  UNION ALL

  SELECT DATE_ADD(booking_date, INTERVAL 1 DAY)
  FROM summer_dates
  CROSS JOIN seed_window
  WHERE booking_date < end_date
),
slot_templates AS (
  SELECT 0 AS slot_shift, 0 AS user_shift, 'After-work sauna session' AS notes
  UNION ALL
  SELECT 2, 2, 'Friends evening sauna'
  UNION ALL
  SELECT 4, 4, 'Late relaxing steam'
),
slots AS (
  SELECT 0 AS slot_index, '16:00:00' AS start_time, '17:00:00' AS end_time
  UNION ALL
  SELECT 1, '17:00:00', '18:00:00'
  UNION ALL
  SELECT 2, '18:00:00', '19:00:00'
  UNION ALL
  SELECT 3, '19:00:00', '20:00:00'
  UNION ALL
  SELECT 4, '20:00:00', '21:00:00'
  UNION ALL
  SELECT 5, '21:00:00', '22:00:00'
),
generated_bookings AS (
  SELECT
    d.booking_date,
    s.start_time,
    s.end_time,
    MOD(TO_DAYS(d.booking_date) + t.user_shift, 6) + 1 AS user_id,
    CONCAT(t.notes, ' on ', DATE_FORMAT(d.booking_date, '%Y-%m-%d')) AS notes
  FROM summer_dates d
  CROSS JOIN slot_templates t
  JOIN slots s
    ON s.slot_index = MOD(DAYOFYEAR(d.booking_date) + t.slot_shift, 6)
)
SELECT
  generated_bookings.user_id,
  generated_bookings.booking_date,
  generated_bookings.start_time,
  generated_bookings.end_time,
  'confirmed',
  users.full_name,
  users.email,
  users.phone,
  generated_bookings.notes
FROM generated_bookings
JOIN users
  ON users.id = generated_bookings.user_id
ORDER BY generated_bookings.booking_date, generated_bookings.start_time;
