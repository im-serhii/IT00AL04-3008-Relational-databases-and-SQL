import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[calc(100svh-73px)] max-w-3xl flex-col items-center justify-center px-4 text-center">
      <div className="text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground">404</div>
      <h1 className="mt-4 text-5xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        The page you are looking for does not exist. Return to the homepage or continue to the booking flow.
      </p>
      <div className="mt-8 flex gap-3">
        <Button asChild>
          <Link to="/">Go Home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/booking">Book Sauna</Link>
        </Button>
      </div>
    </div>
  );
}

