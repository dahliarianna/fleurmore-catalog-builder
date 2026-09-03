import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { subscribeEmail } from "@/lib/subscribers.functions";

const STORAGE_KEY = "fleurmore_welcome_offer";
const emailSchema = z.string().trim().email("Enter a valid email address").max(255);

export function WelcomeOffer() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const subscribe = useServerFn(subscribeEmail);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      return;
    }
    const t = window.setTimeout(() => setOpen(true), 7000);
    return () => window.clearTimeout(t);
  }, []);

  const dismiss = () => {
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid email address");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await subscribe({ data: { email: parsed.data, source: "welcome_popup" } });
      setDone(true);
      try {
        window.localStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      window.setTimeout(() => setOpen(false), 2600);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-foreground/40 px-4 py-10 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="Fleurmore welcome offer"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-xl rounded-sm bg-card px-6 py-12 text-center shadow-2xl sm:px-14 sm:py-16"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="serif text-2xl uppercase tracking-[0.35em] text-primary sm:text-3xl">
          Fleurmore
        </p>

        {done ? (
          <div className="mt-10">
            <h2 className="serif text-3xl text-foreground sm:text-4xl">You're on the list</h2>
            <p className="mt-4 text-sm text-muted-foreground">
              Your 10% off welcome code is on its way to {email.trim()}.
            </p>
          </div>
        ) : (
          <>
            <h2 className="serif mt-10 text-4xl leading-tight text-foreground sm:text-5xl">
              Get 10% Off
              <br />
              Your First Order
            </h2>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Real-touch florals that never fade. Sign up and save on your first reservation or purchase.
            </p>

            <form onSubmit={handleSubmit} className="mt-10 text-left">
              <label htmlFor="welcome-offer-email" className="sr-only">
                Email address
              </label>
              <input
                id="welcome-offer-email"
                type="email"
                autoComplete="email"
                maxLength={255}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Email Address"
                className="w-full border border-border bg-background px-5 py-4 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
              <button
                type="submit"
                disabled={submitting}
                className="mt-3 w-full bg-primary px-5 py-4 text-base font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Get My 10% Off"}
              </button>
            </form>

            <button
              type="button"
              onClick={dismiss}
              className="mt-8 text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
              No thanks
            </button>
          </>
        )}
      </div>
    </div>
  );
}
