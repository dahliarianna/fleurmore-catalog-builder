import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Mail, Lock, User as UserIcon, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { trackMetaEvent } from "@/components/meta-pixel";

type Search = { redirect?: string };

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In or Create Your Fleurmore Account" },
      {
        name: "description",
        content:
          "Sign in to Fleurmore with your email or Google to track orders, save florals into collections and keep your wedding details in one place.",
      },
      { property: "og:title", content: "Sign In or Create Your Fleurmore Account" },
      {
        property: "og:description",
        content: "Track orders, save florals and keep your wedding details in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): Search => ({
    redirect: typeof search['redirect'] === "string" ? search['redirect'] : undefined,
  }),
  component: AuthPage,
});

/** Only same-origin paths may be used as a post-sign-in destination. */
function safePath(value: string | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/account";
  return value;
}

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const { redirect } = Route.useSearch();
  const navigate = useNavigate();
  const dest = safePath(redirect);

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<"confirm" | "reset" | null>(null);

  // Already signed in (or just returned from Google) → continue where they meant to go.
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) navigate({ to: dest, replace: true });
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        trackMetaEvent("CompleteRegistration", { method: session.user.app_metadata?.provider || "email" });
        navigate({ to: dest, replace: true });
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [dest, navigate]);

  const googleSignIn = async () => {
    setBusy(true);
    const returnTo = `${window.location.origin}/auth?redirect=${encodeURIComponent(dest)}`;
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: returnTo });
    if (result.error) {
      setBusy(false);
      toast.error("Google sign-in didn't complete", { description: "Please try again." });
      return;
    }
    if (result.redirected) return;
    navigate({ to: dest, replace: true });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        navigate({ to: dest, replace: true });
        return;
      }
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(dest)}`,
            data: { full_name: name.trim() || undefined },
          },
        });
        if (error) throw error;
        if (data.session) {
          navigate({ to: dest, replace: true });
          return;
        }
        setSent("confirm");
        return;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSent("reset");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong";
      toast.error(message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="max-w-[520px] mx-auto px-6 py-14 sm:py-20">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground hover:text-bordeaux"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to shop
        </Link>

        <div className="mt-6 rounded-2xl border border-border bg-ivory/60 p-7 sm:p-9">
          {sent ? (
            <div className="text-center">
              <h1 className="serif text-3xl">Check your inbox</h1>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                {sent === "confirm"
                  ? `We sent a confirmation link to ${email}. Open it and you'll land right back here, signed in.`
                  : `We sent a password reset link to ${email}. It opens a page where you can set a new one.`}
              </p>
              <button
                onClick={() => {
                  setSent(null);
                  setMode("signin");
                }}
                className="mt-6 text-[11px] uppercase tracking-[0.18em] text-bordeaux hover:opacity-70"
              >
                Back to sign in
              </button>
            </div>
          ) : (
            <>
              <p className="text-[10px] tracking-[0.24em] uppercase text-bordeaux">Fleurmore account</p>
              <h1 className="serif text-3xl mt-2">
                {mode === "signin"
                  ? "Welcome back"
                  : mode === "signup"
                    ? "Create your account"
                    : "Reset your password"}
              </h1>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                {mode === "forgot"
                  ? "Enter the email on your account and we'll send a link to set a new password."
                  : "Your orders, production and shipping status, saved florals and collections — all in one place."}
              </p>

              {mode !== "forgot" && (
                <>
                  <button
                    type="button"
                    onClick={googleSignIn}
                    disabled={busy}
                    className="mt-6 w-full inline-flex items-center justify-center gap-3 rounded-full border border-border bg-card px-6 py-3.5 text-[12px] uppercase tracking-[0.16em] hover:border-bordeaux hover:text-bordeaux transition-colors disabled:opacity-50"
                  >
                    <GoogleMark /> Continue with Google
                  </button>
                  <div className="my-6 flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    <span className="h-px flex-1 bg-border" /> or use email{" "}
                    <span className="h-px flex-1 bg-border" />
                  </div>
                </>
              )}

              <form onSubmit={submit} className="space-y-3">
                {mode === "signup" && (
                  <Field
                    icon={UserIcon}
                    type="text"
                    placeholder="First and last name"
                    value={name}
                    onChange={setName}
                    autoComplete="name"
                  />
                )}
                <Field
                  icon={Mail}
                  type="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={setEmail}
                  required
                  autoComplete="email"
                />
                {mode !== "forgot" && (
                  <Field
                    icon={Lock}
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={setPassword}
                    required
                    minLength={8}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  />
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-3.5 text-[12px] uppercase tracking-[0.18em] text-primary-foreground shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
                </button>
              </form>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11.5px] text-muted-foreground">
                {mode === "signin" ? (
                  <>
                    <button onClick={() => setMode("signup")} className="hover:text-bordeaux">
                      Create an account
                    </button>
                    <button onClick={() => setMode("forgot")} className="hover:text-bordeaux">
                      Forgot password?
                    </button>
                  </>
                ) : (
                  <button onClick={() => setMode("signin")} className="hover:text-bordeaux">
                    Already have an account? Sign in
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-[12px] text-muted-foreground">
          Checked out as a guest?{" "}
          <Link to="/order-status" className="text-bordeaux hover:opacity-70">
            Look up your order
          </Link>
          .
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}

function Field({
  icon: Icon,
  type,
  placeholder,
  value,
  onChange,
  required,
  minLength,
  autoComplete,
}: {
  icon: typeof Mail;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
}) {
  return (
    <label className="flex items-center gap-3 rounded-full border border-border bg-card px-5 py-3.5">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        className="w-full bg-transparent text-[14px] outline-none placeholder:text-muted-foreground/60"
      />
    </label>
  );
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.8-6.8C35.6 2.4 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.9 6.2C12.3 13.2 17.6 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-2.8-.4-4.1H24v8.4h12.7c-.3 2.1-1.6 5.2-4.6 7.3l7.7 6c4.5-4.2 6.7-10.3 6.7-17.6z" />
      <path fill="#FBBC05" d="M10.4 28.5A14.6 14.6 0 0 1 9.6 24c0-1.6.3-3.1.8-4.5l-7.9-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.5 10.7l7.9-6.2z" />
      <path fill="#34A853" d="M24 48c6.2 0 11.5-2 15.3-5.6l-7.7-6c-2.1 1.4-4.8 2.4-7.6 2.4-6.4 0-11.7-3.7-13.6-9.3l-7.9 6.2C6.4 42.6 14.6 48 24 48z" />
    </svg>
  );
}
