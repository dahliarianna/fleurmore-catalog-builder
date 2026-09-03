/**
 * Meta Conversions API server helpers.
 *
 * Uses Meta's open-source parameter builder SDK to normalize + hash customer
 * information, build/refresh the `fbc`/`fbp` parameters, and pick the best
 * client IP — all with the appendix format Meta uses to measure the library.
 */
import { ParamBuilder, PII_DATA_TYPE } from "capi-param-builder-nodejs";

export const PIXEL_ID = "2004180390245798";

export const ALLOWED_EVENTS = [
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
  "Search",
  "CompleteRegistration",
] as const;

export type AllowedEvent = (typeof ALLOWED_EVENTS)[number];

/** Customer information we may know about the shopper. Never logged. */
export interface MetaCustomerInfo {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  externalId?: string;
}

export interface MetaRequestInfo {
  host?: string;
  cookieHeader?: string;
  xForwardedFor?: string;
  remoteAddress?: string;
  userAgent?: string;
  referer?: string;
  /** Landing/current page URL; used to recover `fbclid` when no cookie exists. */
  eventSourceUrl?: string;
  /** Raw cookie values when they don't arrive on the request (e.g. webhooks). */
  fbp?: string;
  fbc?: string;
}

export interface MetaEventInput {
  eventName: AllowedEvent;
  eventId: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  customer?: MetaCustomerInfo;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const pair of cookieHeader.split(";")) {
    const eq = pair.indexOf("=");
    if (eq <= 0) continue;
    const key = pair.slice(0, eq).trim();
    const value = pair.slice(eq + 1).trim();
    try {
      out[decodeURIComponent(key)] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

function firstIp(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const parts = header.split(",").map((p) => p.trim()).filter(Boolean);
  // Prefer IPv6 when the request carries one (Meta's recommendation).
  return parts.find((p) => p.includes(":")) ?? parts[0];
}

/** Build the `user_data` block for one event using Meta's parameter builder. */
export function buildUserData(
  request: MetaRequestInfo,
  customer: MetaCustomerInfo | undefined,
): Record<string, unknown> {
  const cookies = parseCookies(request.cookieHeader);
  if (request.fbp && !cookies["_fbp"]) cookies["_fbp"] = request.fbp;
  if (request.fbc && !cookies["_fbc"]) cookies["_fbc"] = request.fbc;

  const host = request.host || "fleurmore.com";
  const builder = new ParamBuilder(["fleurmore.com", "www.fleurmore.com", host]);
  const xff = firstIp(request.xForwardedFor);

  // Pass the landing URL's query string so the builder can rebuild `fbc` from a
  // raw `fbclid` when the browser cookie was never stored (ITP, first hit).
  const query: Record<string, string> = {};
  for (const candidate of [request.eventSourceUrl, request.referer]) {
    if (!candidate) continue;
    try {
      const params = new URL(candidate).searchParams;
      const fbclid = params.get("fbclid");
      if (fbclid) {
        query["fbclid"] = fbclid;
        break;
      }
    } catch {
      // not an absolute URL — ignore
    }
  }

  const userData: Record<string, unknown> = {};
  try {
    builder.processRequest(host, query, cookies, request.referer ?? null, xff ?? null, request.remoteAddress ?? null);

    const fbc = builder.getFbc();
    const fbp = builder.getFbp();
    const ip = builder.getClientIpAddress();
    if (fbc) userData["fbc"] = fbc;
    if (fbp) userData["fbp"] = fbp;
    if (ip) userData["client_ip_address"] = ip;
  } catch {
    // fall back to raw cookie/IP values below
    if (cookies["_fbc"]) userData["fbc"] = cookies["_fbc"];
    if (cookies["_fbp"]) userData["fbp"] = cookies["_fbp"];
    const ip = xff ?? request.remoteAddress;
    if (ip) userData["client_ip_address"] = ip;
  }

  if (request.userAgent) userData["client_user_agent"] = request.userAgent;

  const hash = (value: string | undefined, type: string): string | null => {
    if (!value) return null;
    try {
      return builder.getNormalizedAndHashedPII(value, type);
    } catch {
      return null;
    }
  };

  const keys: Array<[keyof MetaCustomerInfo, string, string]> = [
    ["email", "em", PII_DATA_TYPE.EMAIL],
    ["phone", "ph", PII_DATA_TYPE.PHONE],
    ["firstName", "fn", PII_DATA_TYPE.FIRST_NAME],
    ["lastName", "ln", PII_DATA_TYPE.LAST_NAME],
    ["city", "ct", PII_DATA_TYPE.CITY],
    ["state", "st", PII_DATA_TYPE.STATE],
    ["zip", "zp", PII_DATA_TYPE.ZIP_CODE],
    ["country", "country", PII_DATA_TYPE.COUNTRY],
    ["externalId", "external_id", PII_DATA_TYPE.EXTERNAL_ID],
  ];

  for (const [field, metaKey, dataType] of keys) {
    const hashed = hash(customer?.[field], dataType);
    if (hashed) userData[metaKey] = [hashed];
  }

  return userData;
}

/** POST one event to Meta. Never throws; failures are reported in the result. */
export async function sendMetaEvent(
  event: MetaEventInput,
  request: MetaRequestInfo,
): Promise<{ ok: boolean; reason?: string }> {
  const accessToken = process.env["META_CAPI_ACCESS_TOKEN"];
  if (!accessToken) return { ok: false, reason: "not_configured" };
  const testEventCode = process.env["META_TEST_EVENT_CODE"];

  const body: Record<string, unknown> = {
    data: [
      {
        event_name: event.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: event.eventId,
        event_source_url: event.eventSourceUrl ?? request.referer,
        action_source: "website",
        user_data: buildUserData(
          { ...request, ...(event.eventSourceUrl ? { eventSourceUrl: event.eventSourceUrl } : {}) },
          event.customer,
        ),
        ...(event.customData ? { custom_data: event.customData } : {}),
      },
    ],
  };
  if (testEventCode) body["test_event_code"] = testEventCode;

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${PIXEL_ID}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) {
      const text = await res.text();
      console.error("Meta CAPI error", res.status, text.slice(0, 500));
      return { ok: false, reason: "provider_error" };
    }
    return { ok: true };
  } catch (e) {
    console.error("Meta CAPI request failed", e);
    return { ok: false, reason: "network_error" };
  }
}
