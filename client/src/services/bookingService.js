import api from "@/services/api";

export async function fetchSlots(date) {
  const response = await api.get(`/bookings/slots?date=${date}`);
  return response.data;
}

export async function createBooking(payload) {
  const response = await api.post("/bookings", payload);
  return response.data;
}

export async function fetchMyBookings() {
  const response = await api.get("/bookings/my");
  return response.data;
}

export async function cancelBooking(id) {
  const response = await api.patch(`/bookings/${id}/cancel`);
  return response.data;
}

