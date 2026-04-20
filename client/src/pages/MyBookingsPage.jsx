import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cancelBooking, fetchMyBookings } from "@/services/bookingService";
import { formatDateLabel, isFutureBooking } from "@/lib/date";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelingId, setCancelingId] = useState(null);

  async function loadBookings() {
    try {
      setLoading(true);
      const response = await fetchMyBookings();
      setBookings(response.data.bookings);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleCancel(id) {
    try {
      setCancelingId(id);
      await cancelBooking(id);
      toast.success("Booking canceled.");
      await loadBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancelingId(null);
    }
  }

  const hasBookings = bookings.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 max-w-2xl">
        <div className="text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground">See Your bookings</div>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">My Bookings</h1>
        <p className="mt-4 text-muted-foreground">
          Review all your sauna reservations and cancel upcoming confirmed bookings when needed.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your reservations</CardTitle>
          <CardDescription>Each booking stays in the database even after cancellation.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-muted-foreground">Loading your bookings...</div>
          ) : !hasBookings ? (
            <div className="rounded-2xl border border-dashed border-border px-6 py-10 text-center">
              <div className="text-lg font-medium">No bookings yet</div>
              <div className="mt-2 text-sm text-muted-foreground">
                Once you create a reservation, it will appear here.
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => {
                  const canCancel = booking.status === "confirmed" && isFutureBooking(booking.bookingDate);

                  return (
                    <TableRow key={booking.id}>
                      <TableCell>#{booking.id}</TableCell>
                      <TableCell>{formatDateLabel(booking.bookingDate)}</TableCell>
                      <TableCell>{booking.startTime.slice(0, 5)}-{booking.endTime.slice(0, 5)}</TableCell>
                      <TableCell>
                        <Badge variant={booking.status === "confirmed" ? "success" : "outline"}>
                          {booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(booking.createdAt).toLocaleString()}</TableCell>
                      <TableCell>{booking.notes || "-"}</TableCell>
                      <TableCell className="text-right">
                        {canCancel ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={cancelingId === booking.id}
                            onClick={() => handleCancel(booking.id)}
                          >
                            {cancelingId === booking.id ? "Canceling..." : "Cancel"}
                          </Button>
                        ) : (
                          <span className="text-sm text-muted-foreground">Not available</span>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
