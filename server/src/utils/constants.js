const SLOT_DEFINITIONS = [
  { startTime: "16:00:00", endTime: "17:00:00", label: "16:00-17:00" },
  { startTime: "17:00:00", endTime: "18:00:00", label: "17:00-18:00" },
  { startTime: "18:00:00", endTime: "19:00:00", label: "18:00-19:00" },
  { startTime: "19:00:00", endTime: "20:00:00", label: "19:00-20:00" },
  { startTime: "20:00:00", endTime: "21:00:00", label: "20:00-21:00" },
  { startTime: "21:00:00", endTime: "22:00:00", label: "21:00-22:00" }
];

const ALLOWED_SLOT_KEYS = new Set(
  SLOT_DEFINITIONS.map((slot) => `${slot.startTime}-${slot.endTime}`)
);

function toDateOnly(value) {
  return new Date(`${value}T00:00:00`);
}

function isBookableBookingDate(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return toDateOnly(value) >= today;
}

function isFutureBookingDate(value) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return toDateOnly(value) > today;
}

function isValidSlot(startTime, endTime) {
  return ALLOWED_SLOT_KEYS.has(`${startTime}-${endTime}`);
}

module.exports = {
  SLOT_DEFINITIONS,
  ALLOWED_SLOT_KEYS,
  isBookableBookingDate,
  isFutureBookingDate,
  isValidSlot
};
