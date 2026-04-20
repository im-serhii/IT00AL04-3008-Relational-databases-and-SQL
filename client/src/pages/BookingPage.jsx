import { useEffect, useState } from "react";
import { startOfDay } from "date-fns";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { CalendarDays, CheckCircle2, Lock, LoaderCircle } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useAuth } from "@/context/AuthContext";
import { createBooking, fetchSlots } from "@/services/bookingService";
import { formatDateLabel, toIsoDate } from "@/lib/date";

const initialContactForm = {
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  notes: ""
};

export default function BookingPage() {
  const { isAuthenticated, user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(startOfDay(new Date()));
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [contactForm, setContactForm] = useState(initialContactForm);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successBooking, setSuccessBooking] = useState(null);

  const selectedDateString = selectedDate ? toIsoDate(selectedDate) : "";

  useEffect(() => {
    if (!selectedDateString) {
      return;
    }

    setSelectedSlot(null);
    setSuccessBooking(null);
    setLoadingSlots(true);

    fetchSlots(selectedDateString)
      .then((response) => {
        setSlots(response.data.slots);
      })
      .catch((error) => {
        setSlots([]);
        toast.error(error.response?.data?.message || "Failed to load slots.");
      })
      .finally(() => {
        setLoadingSlots(false);
      });
  }, [selectedDateString]);

  useEffect(() => {
    if (user) {
      setContactForm((current) => ({
        ...current,
        contactName: user.fullName || "",
        contactEmail: user.email || "",
        contactPhone: user.phone || ""
      }));
    }
  }, [user]);

  async function handleBookingSubmit(event) {
    event.preventDefault();

    if (!selectedSlot) {
      toast.error("Please select a time slot first.");
      return;
    }

    try {
      setSubmitting(true);
      const response = await createBooking({
        bookingDate: selectedDateString,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        ...contactForm
      });

      setSuccessBooking(response.data.booking);
      setSelectedSlot(null);
      setContactForm((current) => ({ ...current, notes: "" }));
      toast.success("Booking confirmed.");

      const refreshed = await fetchSlots(selectedDateString);
      setSlots(refreshed.data.slots);
    } catch (error) {
      toast.error(error.response?.data?.message || "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="mb-8 max-w-2xl">
        <div className="text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground">Three-step booking</div>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">Reserve your sauna session in three clear stages.</h1>
        <p className="mt-4 text-muted-foreground">
          Pick today or a future day, review the live schedule, then confirm a free one-hour slot.
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-3">
        {[
          ["1", "Select Date", "Choose today or a future day from the calendar."],
          ["2", "Select Time Slot", "Available and occupied slots are shown clearly."],
          ["3", "Confirm Booking", "Submit contact details and receive confirmation."]
        ].map(([step, title, text]) => (
          <div key={step} className="rounded-3xl border border-border bg-card p-5">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">{step}</div>
            <h2 className="mt-4 text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="size-5 text-primary" />
              Stage 1: Select Date
            </CardTitle>
            <CardDescription>Today and future dates can be booked.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => date && setSelectedDate(date)}
              disabled={{ before: startOfDay(new Date()) }}
            />
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Stage 2: Select Time Slot</CardTitle>
              <CardDescription>
                {selectedDateString ? `Schedule for ${formatDateLabel(selectedDateString)}` : "Choose a date to load slots."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingSlots ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <LoaderCircle className="size-4 animate-spin" />
                  Loading available time slots...
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {slots.map((slot) => {
                    const isSelected = selectedSlot?.startTime === slot.startTime && selectedSlot?.endTime === slot.endTime;
                    const isAvailable = slot.status === "available";

                    return (
                      <div
                        key={slot.label}
                        className={`rounded-2xl border p-4 transition-colors ${
                          isSelected
                            ? "border-primary bg-primary/5"
                            : isAvailable
                              ? "border-emerald-200 bg-emerald-50/50"
                              : "border-stone-200 bg-stone-100/70"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="font-medium">{slot.label}</div>
                            <div className="mt-1 text-sm text-muted-foreground">
                              {isAvailable ? "This hour is free to reserve." : "This hour has already been booked."}
                            </div>
                          </div>
                          <Badge variant={isAvailable ? "success" : "outline"}>
                            {slot.status}
                          </Badge>
                        </div>
                        {isAvailable ? (
                          <Button
                            className="mt-4 w-full"
                            variant={isSelected ? "secondary" : "default"}
                            onClick={() => setSelectedSlot(slot)}
                          >
                            {isSelected ? "Selected" : "Select"}
                          </Button>
                        ) : (
                          <Button className="mt-4 w-full" variant="outline" disabled>
                            Occupied
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stage 3: Confirm Booking</CardTitle>
              <CardDescription>Contact details are saved with your reservation.</CardDescription>
            </CardHeader>
            <CardContent>
              {successBooking ? (
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
                  <div className="flex items-center gap-3 text-emerald-700">
                    <CheckCircle2 className="size-5" />
                    <h3 className="text-lg font-semibold">Booking successful</h3>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm">
                    <div><span className="font-medium">Booking ID:</span> #{successBooking.id}</div>
                    <div><span className="font-medium">Date:</span> {formatDateLabel(successBooking.bookingDate)}</div>
                    <div><span className="font-medium">Time:</span> {successBooking.startTime.slice(0, 5)}-{successBooking.endTime.slice(0, 5)}</div>
                    <div><span className="font-medium">Status:</span> {successBooking.status}</div>
                    <div><span className="font-medium">Contact:</span> {successBooking.contactName} ({successBooking.contactEmail})</div>
                    {successBooking.notes ? <div><span className="font-medium">Notes:</span> {successBooking.notes}</div> : null}
                  </div>
                </div>
              ) : !selectedSlot ? (
                <Alert>
                  <AlertTitle>No slot selected yet</AlertTitle>
                  <AlertDescription>Select a free time slot in Stage 2 to continue.</AlertDescription>
                </Alert>
              ) : !isAuthenticated ? (
                <Alert className="border-amber-200 bg-amber-50">
                  <AlertTitle className="flex items-center gap-2 text-amber-700">
                    <Lock className="size-4" />
                    Login required
                  </AlertTitle>
                  <AlertDescription className="text-amber-700/90">
                    You can browse availability without an account, but you must be logged in to confirm a booking.
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" asChild>
                        <Link to="/login">Login</Link>
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <Link to="/register">Register</Link>
                      </Button>
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <form className="flex flex-col gap-4" onSubmit={handleBookingSubmit}>
                  <div className="rounded-2xl border border-border bg-muted/30 p-4 text-sm">
                    <div className="font-medium">Selected slot</div>
                    <div className="mt-1 text-muted-foreground">
                      {formatDateLabel(selectedDateString)} at {selectedSlot.label}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="contactName">Full name</Label>
                    <Input
                      id="contactName"
                      value={contactForm.contactName}
                      onChange={(event) =>
                        setContactForm((current) => ({ ...current, contactName: event.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={contactForm.contactEmail}
                      onChange={(event) =>
                        setContactForm((current) => ({ ...current, contactEmail: event.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="contactPhone">Phone number</Label>
                    <Input
                      id="contactPhone"
                      value={contactForm.contactPhone}
                      onChange={(event) =>
                        setContactForm((current) => ({ ...current, contactPhone: event.target.value }))
                      }
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="notes">Notes (optional)</Label>
                    <Textarea
                      id="notes"
                      value={contactForm.notes}
                      onChange={(event) => setContactForm((current) => ({ ...current, notes: event.target.value }))}
                      placeholder="Add any extra information for the booking."
                    />
                  </div>

                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Confirming booking..." : "Confirm Booking"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
