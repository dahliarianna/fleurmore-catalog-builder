import { createServerFn } from "@tanstack/react-start";
import { getRequest, getRequestHeader } from "@tanstack/react-start/server";
import { ALLOWED_EVENTS, sendMetaEvent, type AllowedEvent } from "./meta-capi.server";

export interface CapiInput {
  eventName: string;
  eventId: string;
  eventSourceUrl?: string;
  customData?: Record<string, unknown>;
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  externalId?: string;
  fbp?: string;
  fbc?: string;
}

const MAX_JSON_BYTES = 8_000;

type ValidatedCapiInput = Omit<CapiInput, "eventName"> & { eventName: AllowedEvent };

function str(value: unknown, max: number): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : undefined;
}

function validate(input: CapiInput): ValidatedCapiInput {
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

  return {
    eventName: eventName as AllowedEvent,
    eventId,
    ...(str(input.eventSourceUrl, 1000) ? { eventSourceUrl: str(input.eventSourceUrl, 1000) } : {}),
    ...(customData ? { customData } : {}),
    ...(str(input.email, 320) ? { email: str(input.email, 320) } : {}),
    ...(str(input.phone, 40) ? { phone: str(input.phone, 40) } : {}),
    ...(str(input.firstName, 100) ? { firstName: str(input.firstName, 100) } : {}),
    ...(str(input.lastName, 100) ? { lastName: str(input.lastName, 100) } : {}),
    ...(str(input.city, 100) ? { city: str(input.city, 100) } : {}),
    ...(str(input.state, 60) ? { state: str(input.state, 60) } : {}),
    ...(str(input.zip, 20) ? { zip: str(input.zip, 20) } : {}),
    ...(str(input.country, 60) ? { country: str(input.country, 60) } : {}),
    ...(str(input.externalId, 120) ? { externalId: str(input.externalId, 120) } : {}),
    ...(str(input.fbp, 200) ? { fbp: str(input.fbp, 200) } : {}),
    ...(str(input.fbc, 400) ? { fbc: str(input.fbc, 400) } : {}),
  };
}

/**
 * Meta Conversions API relay.
 * Mirrors a browser Pixel event server-side using the SAME event id so Meta
 * deduplicates the browser/server pair into one event.
 */
export const sendMetaConversion = createServerFn({ method: "POST" })
  .inputValidator((data: CapiInput) => validate(data))
  .handler(async ({ data }) => {
    let host: string | undefined;
    let cookieHeader: string | undefined;
    let xForwardedFor: string | undefined;
    let remoteAddress: string | undefined;
    let userAgent: string | undefined;
    let referer: string | undefined;
    try {
      host = getRequestHeader("host") ?? undefined;
      cookieHeader = getRequestHeader("cookie") ?? undefined;
      xForwardedFor = getRequestHeader("x-forwarded-for") ?? undefined;
      remoteAddress = getRequestHeader("cf-connecting-ip") ?? undefined;
      userAgent = getRequestHeader("user-agent") ?? undefined;
      referer = getRequestHeader("referer") ?? getRequest()?.url;
    } catch {
      // request context unavailable — send what we have
    }

    return sendMetaEvent(
      {
        eventName: data.eventName,
        eventId: data.eventId,
        ...(data.eventSourceUrl ? { eventSourceUrl: data.eventSourceUrl } : {}),
        ...(data.customData ? { customData: data.customData } : {}),
        customer: {
          ...(data.email ? { email: data.email } : {}),
          ...(data.phone ? { phone: data.phone } : {}),
          ...(data.firstName ? { firstName: data.firstName } : {}),
          ...(data.lastName ? { lastName: data.lastName } : {}),
          ...(data.city ? { city: data.city } : {}),
          ...(data.state ? { state: data.state } : {}),
          ...(data.zip ? { zip: data.zip } : {}),
          ...(data.country ? { country: data.country } : {}),
          ...(data.externalId ? { externalId: data.externalId } : {}),
        },
      },
      {
        ...(host ? { host } : {}),
        ...(cookieHeader ? { cookieHeader } : {}),
        ...(xForwardedFor ? { xForwardedFor } : {}),
        ...(remoteAddress ? { remoteAddress } : {}),
        ...(userAgent ? { userAgent } : {}),
        ...(referer ? { referer } : {}),
        ...(data.fbp ? { fbp: data.fbp } : {}),
        ...(data.fbc ? { fbc: data.fbc } : {}),
      },
    );
  });
