/**
 * Local ring buffer of Meta events fired in this browser, used by the
 * Pixel + CAPI dedupe monitor. Purely diagnostic: it never leaves the device.
 */

const KEY = "fm_meta_event_log";
const MAX = 200;

export interface MetaEventRecord {
  event: string;
  eventId: string;
  at: number;
  /** true when the browser Pixel was skipped (non-production domain). */
  suppressed: boolean;
  /** true when the event was mirrored to the Conversions API. */
  mirrored: boolean;
  path: string;
  contentIds: string[];
  value?: number;
}

export function readMetaEventLog(): MetaEventRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as MetaEventRecord[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function clearMetaEventLog(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // storage unavailable
  }
}

export function recordMetaEvent(record: MetaEventRecord): void {
  if (typeof window === "undefined") return;
  try {
    const next = [...readMetaEventLog(), record].slice(-MAX);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("fm-meta-event-logged"));
  } catch {
    // storage unavailable
  }
}

export interface DedupeFinding {
  severity: "error" | "warning";
  title: string;
  detail: string;
}

/** Events Meta deduplicates by eventID across browser + server. */
const DEDUPE_WINDOW_MS = 5_000;

export function analyzeMetaEventLog(log: MetaEventRecord[]): DedupeFinding[] {
  const findings: DedupeFinding[] = [];

  // Same event id used more than once — Meta drops the later ones.
  const byId = new Map<string, MetaEventRecord[]>();
  for (const r of log) {
    if (!r.eventId) continue;
    byId.set(r.eventId, [...(byId.get(r.eventId) ?? []), r]);
  }
  for (const [id, rs] of byId) {
    if (rs.length > 1) {
      findings.push({
        severity: "error",
        title: `Reused event id on ${rs[0]!.event}`,
        detail: `${rs.length} browser events share eventID ${id}. Meta keeps the first and discards the rest — rotate the id per occurrence.`,
      });
    }
  }

  // Same event name fired twice in quick succession with different ids.
  const byName = new Map<string, MetaEventRecord[]>();
  for (const r of log) byName.set(r.event, [...(byName.get(r.event) ?? []), r]);
  for (const [event, rs] of byName) {
    const sorted = [...rs].sort((a, b) => a.at - b.at);
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1]!;
      const cur = sorted[i]!;
      if (cur.at - prev.at < DEDUPE_WINDOW_MS && cur.eventId !== prev.eventId && cur.path === prev.path) {
        findings.push({
          severity: "warning",
          title: `${event} fired twice within ${Math.round((cur.at - prev.at) / 100) / 10}s`,
          detail: `Two separate ids on ${cur.path}. Meta counts both — guard the second call site so one action reports one event.`,
        });
        break;
      }
    }
  }

  const unmirrored = log.filter((r) => !r.mirrored && !r.suppressed);
  if (unmirrored.length > 0) {
    findings.push({
      severity: "warning",
      title: "Events without a server mirror",
      detail: `${unmirrored.length} event(s) fired in the browser only. Without the Conversions API pair, Meta has no server signal to match.`,
    });
  }

  return findings;
}
