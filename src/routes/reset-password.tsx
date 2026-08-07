import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a New Fleurmore Password" },
      {
        name: "description",
        content: "Choose a new password for your Fleurmore account and get back to your orders and saved florals.",
      },
      { property: "og:title", content: "Set a New Fleurmore Password" },
      { property: "og:description", content: "Choose a new password for your Fleurmore account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // The recovery link puts a session in place before this page renders.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error("Those passwords don't match");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated");
    navigate({ to: "/account", replace: true });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="max-w-[480px] mx-auto px-6 py-16 sm:py-24">
        <div className="rounded-2xl border border-border bg-ivory/60 p-7 sm:p-9">
          <p className="text-[10px] tracking-[0.24em] uppercase text-bordeaux">Fleurmore account</p>
          <h1 className="serif text-3xl mt-2">Set a new password</h1>
          {!ready ? (
            <p className="mt-4 text-[13.5px] leading-relaxed text-muted-foreground">
              Open this page from the reset link in your email and the form will appear here.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-3">
              <label className="flex items-center gap-3 rounded-full border border-border bg-card px-5 py-3.5">
                <Lock className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                <input
                  type="password"
                  placeholder="New password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full bg-transparent text-[14px] outline-none placeholder:text-muted-foreground/60"
                />
              </label>
              <label className="flex items-center gap-3 rounded-full border border-border bg-card px-5 py-3.5">
                <Lock className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                  className="w-full bg-transparent text-[14px] outline-none placeholder:text-muted-foreground/60"
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-bordeaux to-primary px-6 py-3.5 text-[12px] uppercase tracking-[0.18em] text-primary-foreground shadow-sm hover:shadow-lg hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Update password
              </button>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
