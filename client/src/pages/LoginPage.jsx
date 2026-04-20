import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setSubmitting(true);
      await login(form);
      toast.success("Welcome back.");
      navigate(location.state?.from?.pathname || "/my-bookings", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100svh-73px)] max-w-6xl items-center px-4 py-12">
      <div className="grid w-full gap-8 md:grid-cols-[0.9fr_1.1fr]">
        <div className="max-w-md">
          <div className="text-sm font-medium uppercase tracking-[0.25em] text-muted-foreground">Account access</div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">Log in to manage your sauna bookings.</h1>
          <p className="mt-4 text-muted-foreground">
            Use your email and password to continue. Protected routes and booking ownership are enforced by JWT auth.
          </p>
        </div>

        <Card className="mx-auto w-full max-w-lg">
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter your email and password.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  required
                />
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? "Logging in..." : "Login"}
              </Button>
            </form>
            <p className="mt-4 text-sm text-muted-foreground">
              No account yet?{" "}
              <Link to="/register" className="font-medium text-primary hover:underline">
                Register here
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

