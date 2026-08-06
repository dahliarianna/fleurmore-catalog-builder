import { ShieldCheck, PackageCheck, RefreshCcw, CheckCircle2, AlertTriangle } from "lucide-react";
import {
  DEPOSIT_PERCENT_LABEL,
  DEPOSIT_RELEASE_DAYS,
  DEPOSIT_STEPS,
  depositState,
  formatMoney,
  type DepositStateKey,
} from "@/lib/deposit";
import { formatShort } from "@/lib/lead-time";

const ICONS: Record<DepositStateKey, typeof ShieldCheck> = {
  none: ShieldCheck,
  held: ShieldCheck,
  "awaiting-return": PackageCheck,
  releasing: RefreshCcw,
  released: CheckCircle2,
  deducted: AlertTriangle,
};

export function DepositStatus({
  amount,
  returnBy = null,
  tags = [],
  className = "",
}: {
  amount: number;
  returnBy?: Date | null;
  tags?: readonly string[];
  className?: string;
}) {
  const state = depositState({ amount, returnBy, tags });
  const Icon = ICONS[state.key];

  return (
    <div className={`rounded-2xl border border-border bg-ivory/60 p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-blush/50 text-bordeaux ring-4 ring-background">
            <Icon className="w-5 h-5" strokeWidth={1.5} />
          </span>
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-bordeaux">
              Damage deposit
            </p>
            <h3 className="serif text-2xl mt-1">{state.label}</h3>
          </div>
        </div>
        {amount > 0 && (
          <div className="text-right">
            <p className="serif text-2xl">{formatMoney(amount)}</p>
            <p className="text-[10px] tracking-[0.18em] uppercase text-muted-foreground mt-0.5">
              {DEPOSIT_PERCENT_LABEL} refundable
            </p>
          </div>
        )}
      </div>

      {state.key !== "none" && (
        <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Deposit progress">
          {DEPOSIT_STEPS.map((label, i) => {
            const done = i <= state.step;
            return (
              <li key={label} className="min-w-0">
                <span
                  className={`block h-1 rounded-full ${done ? "bg-bordeaux" : "bg-border"}`}
                  aria-hidden
                />
                <span
                  className={`mt-2 block text-[10px] leading-tight tracking-[0.12em] uppercase ${
                    i === state.step ? "text-bordeaux" : "text-muted-foreground"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      <p className="mt-5 text-[13.5px] leading-relaxed text-muted-foreground">{state.detail}</p>

      {state.releaseDate && state.key !== "released" && (
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-[11px] tracking-[0.14em] uppercase text-bordeaux ring-1 ring-border">
          Release expected {formatShort(state.releaseDate)}
          <span className="text-muted-foreground normal-case tracking-normal">est.</span>
        </p>
      )}

      <p className="mt-4 text-[12px] text-muted-foreground">
        Refunds are issued to your original payment method within {DEPOSIT_RELEASE_DAYS} business
        days of check-in. Normal wedding wear is expected and never deducted.
      </p>
    </div>
  );
}
