import { format, isAfter, isBefore, parseISO, startOfDay } from "date-fns";

export function formatDateLabel(value) {
  return format(parseISO(value), "EEEE, MMMM d, yyyy");
}

export function formatDateTime(date, time) {
  return `${date} ${time.slice(0, 5)}`;
}

export function isBookableBooking(bookingDate) {
  return !isBefore(startOfDay(parseISO(bookingDate)), startOfDay(new Date()));
}

export function isFutureBooking(bookingDate) {
  return isAfter(startOfDay(parseISO(bookingDate)), startOfDay(new Date()));
}

export function toIsoDate(date) {
  return format(date, "yyyy-MM-dd");
}
