import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestHeader } from "@tanstack/react-start/server";

const PIXEL_ID = "2004180390245798";

const ALLOWED_EVENTS = [
  "PageView",
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
  "Purchase",
  "Search",
  "CompleteRegistration",
] as const;

type AllowedEvent = (typeof ALLOWED_EVENTS)[number];

export interface CapiInput {
  eventName: string;
  eventId: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  email?: string;
}

const MAX_JSON_BYTES = 8_000;

function validate(input: CapiInput): {
  eventName: AllowedEvent;
  eventId: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  email?: string;
} {
  if (!input || typeof input !== "object") throw new Error("Invalid payload");
  const eventName = String(input.eventName ?? "");
  if (!(ALLOWED_EVENTS as readonly string[]).includes(eventName)) {
    throw new Error("Unsupported event");
  }
  const eventId = String(input.eventId ?? "").slice(0, 120);
  if (!eventId) throw new Error("Missing event id");

  let customData: Record<string, unknown> | undefined;
  if (input.customData && typeof input.customData === "object") {
    const serialized = JSON.stringify(input.customData);
    if (serialized.length <= MAX_JSON_BYTES) {
      customData = input.customData as Record<string, unknown>;
    }
  }

  const eventSourceUrl =
    typeof input.eventSourceUrl === "string" ? input.eventSourceUrl.slice(0, 1000) : undefined;
  const email = typeof input.email === "string" ? input.email.slice(0, 320) : undefined;

  return { eventName: eventName as AllowedEvent, eventId, eventSourceUrl, customData, email };
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function readCookie(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}

/**
 * Meta Conversions API relay.
 * Mirrors a browser Pixel event server-side using the SAME event id so Meta
 * deduplicates the browser/server pair into one event.
 */
export const sendMetaConversion = createServerFn({ method: "POST" })
  .inputValidator((data: CapiInput) => validate(data))
  .handler(async ({ data }) => {
    const accessToken = process.env["META_CAPI_ACCESS_TOKEN"];
    if (!accessToken) return { ok: false as const, reason: "not_configured" };

    const testEventCode = process.env["META_TEST_EVENT_CODE"];

    let clientIp: string | undefined;
    let userAgent: string | undefined;
    let cookieHeader: string | undefined;
    let referer: string | undefined;
    try {
      const forwarded = getRequestHeader("x-forwarded-for");
      clientIp =
        forwarded?.split(",")[0]?.trim() ||
        getRequestHeader("cf-connecting-ip") ||
        undefined;
      userAgent = getRequestHeader("user-agent") ?? undefined;
      cookieHeader = getRequestHeader("cookie") ?? undefined;
      referer = getRequestHeader("referer") ?? undefined;
      if (!referer) {
        const req = getRequest();
        referer = req?.url;
      }
    } catch {
      // request context unavailable — send what we have
    }

    const userData: Record<string, unknown> = {};
    if (clientIp) userData["client_ip_address"] = clientIp;
    if (userAgent) userData["client_user_agent"] = userAgent;

    const fbp = readCookie(cookieHeader, "_fbp");
    const fbc = readCookie(cookieHeader, "_fbc");
    if (fbp) userData["fbp"] = fbp;
    if (fbc) userData["fbc"] = fbc;

    if (data.email) {
      const normalized = data.email.trim().toLowerCase();
      if (normalized.includes("@")) {
        userData["em"] = [await sha256Hex(normalized)];
      }
    }

    const body: Record<string, unknown> = {
      data: [
        {
          event_name: data.eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: data.eventId,
          event_source_url: data.eventSourceUrl ?? referer,
          action_source: "website",
          user_data: userData,
          ...(data.customData ? { custom_data: data.customData } : {}),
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
        return { ok: false as const, reason: "provider_error" };
      }
      return { ok: true as const };
    } catch (e) {
      console.error("Meta CAPI request failed", e);
      return { ok: false as const, reason: "network_error" };
    }
  });
