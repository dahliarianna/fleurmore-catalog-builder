/**
 * Browser-side Meta parameter capture.
 *
 * Mirrors the client half of Meta's parameter builder: it captures the click id
 * (`fbclid`) into a correctly formatted `_fbc` cookie as early as possible in the
 * visit, makes sure a `_fbp` browser id exists, and exposes the raw cookie values
 * so they can be forwarded to the Conversions API.
 *
 * Cookie values are written once and never normalized or lowercased afterwards —
 * `_fbc` is case sensitive.
 */

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** Registrable domain for first-party cookies, e.g. "fleurmore.com". */
function cookieDomain(): string | null {
  const host = window.location.hostname;
  if (host === "localhost" || /^[\d.]+$/.test(host)) return null;
  const parts = host.split(".");
  if (parts.length < 2) return null;
  return `.${parts.slice(-2).join(".")}`;
}

export function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  for (const part of document.cookie.split(";")) {
    const raw = part.trim();
    const eq = raw.indexOf("=");
    if (eq <= 0) continue;
    if (raw.slice(0, eq) !== name) continue;
    const value = raw.slice(eq + 1);
    try {
      return decodeURIComponent(value);
    } catch {
      return value;
    }
  }
  return undefined;
}

function writeCookie(name: string, value: string) {
  const domain = cookieDomain();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie =
    `${name}=${value}; Max-Age=${ONE_YEAR_SECONDS}; Path=/; SameSite=Lax` +
    (domain ? `; Domain=${domain}` : "") +
    secure;
}

/** Meta cookies are `fb.<subdomainIndex>.<creationTime>.<payload>[.appendix]`. */
function isValidMetaCookie(value: string | undefined): boolean {
  if (!value) return false;
  const segments = value.split(".");
  if (segments.length < 4 || segments.length > 5) return false;
  return (
    segments[0] === "fb" &&
    /^\d+$/.test(segments[1] ?? "") &&
    /^\d+$/.test(segments[2] ?? "") &&
    Boolean(segments[3])
  );
}

function subdomainIndex(): number {
  const host = window.location.hostname;
  if (host === "localhost" || /^[\d.]+$/.test(host)) return 0;
  return Math.max(host.split(".").length - 2, 0);
}

/**
 * Capture `fbclid` into `_fbc` and make sure `_fbp` exists.
 * Safe to call on every navigation; existing valid cookies are left untouched.
 */
export function captureMetaParams(): { fbp?: string; fbc?: string } {
  if (typeof window === "undefined" || typeof document === "undefined") return {};
  try {
    const idx = subdomainIndex();

    let fbc = readCookie("_fbc");
    const fbclid =
      new URLSearchParams(window.location.search).get("fbclid") ??
      (() => {
        try {
          return document.referrer
            ? new URL(document.referrer).searchParams.get("fbclid")
            : null;
        } catch {
          return null;
        }
      })();

    if (fbclid) {
      const existingPayload = isValidMetaCookie(fbc) ? fbc!.split(".")[3] : undefined;
      if (existingPayload !== fbclid) {
        fbc = `fb.${idx}.${Date.now()}.${fbclid}`;
        writeCookie("_fbc", fbc);
      }
    } else if (!isValidMetaCookie(fbc)) {
      fbc = undefined;
    }

    let fbp = readCookie("_fbp");
    if (!isValidMetaCookie(fbp)) {
      fbp = `fb.${idx}.${Date.now()}.${Math.floor(Math.random() * 2147483647)}`;
      writeCookie("_fbp", fbp);
    }

    return { ...(fbp ? { fbp } : {}), ...(fbc ? { fbc } : {}) };
  } catch {
    return {};
  }
}

const PURCHASE_ID_KEY = "fm_meta_purchase_id";

/**
 * Stable id for the current purchase intent, shared between the browser Purchase
 * event and the server Purchase sent from the Shopify order webhook so Meta
 * deduplicates the pair.
 */
export function metaPurchaseEventId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const existing = window.localStorage.getItem(PURCHASE_ID_KEY);
    if (existing) return existing;
    const id = `purchase-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(PURCHASE_ID_KEY, id);
    return id;
  } catch {
    return undefined;
  }
}

/**
 * Records that a Purchase has been reported for this event id. The receipt can
 * remount (back navigation, refresh, cart edits) while the cart still holds the
 * order, so the fired id is persisted instead of the id being rotated: rotating
 * would mint a new id on remount and Meta would count a second Purchase.
 */
const PURCHASE_REPORTED_KEY = "fm_meta_purchase_reported";

export function purchaseAlreadyReported(eventId?: string): boolean {
  if (typeof window === "undefined" || !eventId) return false;
  try {
    return window.localStorage.getItem(PURCHASE_REPORTED_KEY) === eventId;
  } catch {
    return false;
  }
}

export function markPurchaseReported(eventId?: string): void {
  if (typeof window === "undefined" || !eventId) return;
  try {
    window.localStorage.setItem(PURCHASE_REPORTED_KEY, eventId);
  } catch {
    // storage unavailable — dedupe falls back to the in-render guard
  }
}

/**
 * Starts a fresh purchase intent. Called only when a brand-new Shopify cart is
 * created, never when the cart is cleared: clearing happens right after a
 * completed checkout, and rotating the id there would leave the browser
 * Purchase and the webhook's Conversions API Purchase with different event ids,
 * so Meta would count the same order twice.
 */
export function startNewPurchaseIntent(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PURCHASE_ID_KEY);
    window.localStorage.removeItem(PURCHASE_REPORTED_KEY);
  } catch {
    // storage unavailable — nothing to clear
  }
}

