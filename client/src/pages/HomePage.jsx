import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const highlights = [
  {
    title: "Clear slot availability",
    description: "Users can immediately see which sauna hours are free and which are already occupied.",
    icon: Clock3
  },
  {
    title: "Secure user accounts",
    description: "Registration, login, JWT sessions, and protected pages keep booking ownership in the right hands.",
    icon: ShieldCheck
  },
  {
    title: "Simple booking management",
    description: "Each customer can review and cancel future bookings from a dedicated page.",
    icon: CheckCircle2
  }
];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/70 bg-[radial-gradient(circle_at_top_left,_rgba(245,158,11,0.16),_transparent_32%),linear-gradient(180deg,_rgba(255,255,255,0.98),_rgba(245,245,244,0.9))]">
        <div className="mx-auto grid min-h-[calc(100svh-73px)] max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div className="max-w-2xl">
            <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-stone-950 md:text-6xl">
              Book one peaceful sauna session at a time.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-stone-600 md:text-lg">
              This full-stack app demonstrates authentication, MySQL schema design, slot conflict prevention,
              and a clean three-step booking flow for one sauna location.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link to="/booking">
                  Book Sauna
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/my-bookings">View My Bookings</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-[2rem] border border-stone-200 bg-white/85 p-6 shadow-soft backdrop-blur">
            <div className="rounded-[1.5rem] bg-stone-950 p-6 text-stone-50">
              <div className="text-xs uppercase tracking-[0.35em] text-amber-300/90">Daily Schedule</div>
              <div className="mt-4 text-3xl font-semibold">16:00 to 22:00</div>
              <p className="mt-3 max-w-sm text-sm leading-6 text-stone-300">
                Six one-hour slots are available each day. Every slot can only be booked once, and canceled
                bookings free the time again.
              </p>
            </div>
            <div className="mt-6 grid gap-4">
              {[
                ["Select date", "Pick today or a future day from the booking calendar."],
                ["Choose slot", "See available and occupied times instantly."],
                ["Confirm booking", "Submit contact details and receive a success summary."]
              ].map(([title, text], index) => (
                <div key={title} className="grid grid-cols-[auto_1fr] gap-4 rounded-2xl border border-stone-200 p-4">
                  <div className="flex size-10 items-center justify-center rounded-full bg-amber-100 text-sm font-semibold text-amber-700">
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium text-stone-900">{title}</div>
                    <div className="mt-1 text-sm text-stone-600">{text}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
