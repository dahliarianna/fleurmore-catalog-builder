import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, CheckCircle2, Info, Loader2, RefreshCw, Trash2, XCircle } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageHeader } from "@/components/shop-data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parseMetaImportLog, type ParsedLogReport } from "@/lib/meta-log-parser";
import { fetchAndValidateFeed, type FeedReport } from "@/lib/feed-validator";
import {
  analyzeMetaEventLog,
  clearMetaEventLog,
  readMetaEventLog,
  type MetaEventRecord,
} from "@/lib/meta-event-log";

export const Route = createFileRoute("/tools/catalog-sync")({
  head: () => ({
    meta: [
      { title: "Catalog Sync Status | Fleurmore" },
      {
        name: "description",
        content:
          "Internal Fleurmore tooling: review Meta Commerce Manager import logs, validate the product feed, and monitor Pixel and Conversions API deduplication.",
      },
      { property: "og:title", content: "Catalog Sync Status | Fleurmore" },
      {
        property: "og:description",
        content: "Import log review, feed validation and Pixel/CAPI dedupe monitoring for the Fleurmore catalog.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CatalogSync,
});

function StatusIcon({ status }: { status: "pass" | "warn" | "fail" }) {
  if (status === "pass") return <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />;
  if (status === "warn") return <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" aria-hidden />;
  return <XCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" aria-hidden />;
}

function Panel({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 md:p-8">
      <h2 className="serif text-2xl">{title}</h2>
      {sub ? <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{sub}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

/* ---------------------------------- logs ---------------------------------- */

function ImportLogPanel() {
  const [raw, setRaw] = useState("");
  const [report, setReport] = useState<ParsedLogReport | null>(null);

  return (
    <Panel
      title="Commerce Manager import log"
      sub="Paste the error/warning list (or the downloaded CSV) from Commerce Manager → Catalog → Data sources → Import history. Nothing is uploaded; the log is parsed in your browser."
    >
      <Textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={8}
        placeholder="e.g. Error	50143167348986	Image could not be fetched…"
        className="font-mono text-xs"
        aria-label="Meta Commerce Manager import log"
      />
      <div className="flex flex-wrap gap-3 mt-4">
        <Button onClick={() => setReport(parseMetaImportLog(raw))} disabled={!raw.trim()}>
          Analyze log
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setRaw("");
            setReport(null);
          }}
        >
          Clear
        </Button>
      </div>

      {report ? (
        <div className="mt-8 space-y-4">
          <p className="text-sm text-muted-foreground">
            {report.rows} row(s) read — {report.errorCount} error(s), {report.warningCount} warning(s),{" "}
            {report.issues.length} distinct issue type(s).
          </p>

          {report.issues.length === 0 ? (
            <p className="text-sm">No recognizable Meta issues in that log.</p>
          ) : (
            report.issues.map((issue) => (
              <div key={`${issue.title}-${issue.severity}`} className="rounded-xl border border-border p-4">
                <div className="flex gap-3">
                  <StatusIcon status={issue.severity === "error" ? "fail" : "warn"} />
                  <div className="min-w-0">
                    <p className="font-medium">
                      {issue.title}{" "}
                      <span className="text-muted-foreground font-normal">
                        · {issue.count} row(s)
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground font-mono mt-1 break-words">{issue.message}</p>
                    <p className="text-sm mt-3 leading-relaxed">
                      <span className="font-medium">Suggested fix: </span>
                      {issue.fix}
                    </p>
                    {issue.itemIds.length > 0 ? (
                      <p className="text-xs text-muted-foreground mt-2 break-words">
                        Item ids: {issue.itemIds.slice(0, 20).join(", ")}
                        {issue.itemIds.length > 20 ? ` +${issue.itemIds.length - 20} more` : ""}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            ))
          )}

          {report.unmatched.length > 0 ? (
            <details className="rounded-xl border border-border p-4">
              <summary className="text-sm cursor-pointer">
                {report.unmatched.length} unrecognized row(s)
              </summary>
              <pre className="text-xs font-mono mt-3 whitespace-pre-wrap text-muted-foreground">
                {report.unmatched.join("\n")}
              </pre>
            </details>
          ) : null}
        </div>
      ) : null}
    </Panel>
  );
}

/* ------------------------------- feed check ------------------------------- */

function FeedValidatorPanel() {
  const [report, setReport] = useState<FeedReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReport(await fetchAndValidateFeed());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not fetch the feed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  const flagged = useMemo(() => (report?.items ?? []).filter((i) => i.problems.length > 0), [report]);

  return (
    <Panel
      title="Meta feed validator"
      sub="Fetches /api/public/catalog.xml live and checks every field Commerce Manager requires, plus the variant-id alignment the Pixel depends on."
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void run()} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="h-4 w-4" aria-hidden />}
          Re-run validation
        </Button>
        {report ? (
          <span className="text-sm text-muted-foreground">
            {report.itemCount} items · checked {new Date(report.fetchedAt).toLocaleTimeString()}
          </span>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive mt-4">
          {error}
        </p>
      ) : null}

      {report ? (
        <ul className="mt-6 space-y-3">
          {report.checks.map((c) => (
            <li key={c.label} className="flex gap-3">
              <StatusIcon status={c.status} />
              <div>
                <p className="font-medium">{c.label}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {flagged.length > 0 ? (
        <details className="rounded-xl border border-border p-4 mt-6">
          <summary className="text-sm cursor-pointer">{flagged.length} item(s) with problems</summary>
          <div className="mt-3 space-y-3">
            {flagged.slice(0, 50).map((i) => (
              <div key={i.id || i.title} className="text-sm">
                <p className="font-medium">
                  {i.title || "(untitled)"} <span className="font-mono text-xs text-muted-foreground">{i.id}</span>
                </p>
                <p className="text-muted-foreground">{i.problems.join(" · ")}</p>
              </div>
            ))}
          </div>
        </details>
      ) : null}

      {report && report.items.length > 0 ? (
        <details className="rounded-xl border border-border p-4 mt-4">
          <summary className="text-sm cursor-pointer">All {report.items.length} feed items</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">g:id (variant)</th>
                  <th className="py-2 pr-4 font-medium">Title</th>
                  <th className="py-2 pr-4 font-medium">Price</th>
                  <th className="py-2 pr-4 font-medium">Mode</th>
                  <th className="py-2 font-medium">Group</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {report.items.map((i) => (
                  <tr key={`${i.id}-${i.title}`} className="border-t border-border">
                    <td className="py-2 pr-4">{i.id}</td>
                    <td className="py-2 pr-4 font-sans">{i.title}</td>
                    <td className="py-2 pr-4">{i.price}</td>
                    <td className="py-2 pr-4">{i.ownership}</td>
                    <td className="py-2">{i.group}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : null}
    </Panel>
  );
}

/* ------------------------------ dedupe monitor ---------------------------- */

function DedupeMonitorPanel() {
  const [log, setLog] = useState<MetaEventRecord[]>([]);

  const refresh = useCallback(() => setLog(readMetaEventLog()), []);

  useEffect(() => {
    refresh();
    const onLogged = () => refresh();
    window.addEventListener("fm-meta-event-logged", onLogged);
    return () => window.removeEventListener("fm-meta-event-logged", onLogged);
  }, [refresh]);

  const findings = useMemo(() => analyzeMetaEventLog(log), [log]);
  const suppressed = log.filter((r) => r.suppressed).length;

  return (
    <Panel
      title="Pixel + CAPI dedupe monitor"
      sub="Every Meta event fired in this browser is recorded locally with its event id. Duplicate ids, double fires and browser-only events are flagged here."
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={refresh}>
          <RefreshCw className="h-4 w-4" aria-hidden />
          Refresh
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            clearMetaEventLog();
            refresh();
          }}
        >
          <Trash2 className="h-4 w-4" aria-hidden />
          Clear log
        </Button>
        <span className="text-sm text-muted-foreground">
          {log.length} event(s) recorded
          {suppressed > 0 ? ` · ${suppressed} suppressed (non-production domain)` : ""}
        </span>
      </div>

      {suppressed > 0 ? (
        <p className="flex gap-3 text-sm text-muted-foreground mt-6">
          <Info className="h-4 w-4 shrink-0 mt-0.5" aria-hidden />
          Suppressed rows were captured on a preview domain, where the Pixel intentionally does not fire. Browse
          fleurmore.com to record live events.
        </p>
      ) : null}

      <div className="mt-6 space-y-3">
        {log.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No events yet. Browse the store in this tab, then come back.
          </p>
        ) : findings.length === 0 ? (
          <p className="flex gap-3 text-sm">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden />
            No duplicate event ids or double fires detected across {log.length} event(s).
          </p>
        ) : (
          findings.map((f) => (
            <div key={f.title} className="flex gap-3 rounded-xl border border-border p-4">
              <StatusIcon status={f.severity === "error" ? "fail" : "warn"} />
              <div>
                <p className="font-medium">{f.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.detail}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {log.length > 0 ? (
        <details className="rounded-xl border border-border p-4 mt-6">
          <summary className="text-sm cursor-pointer">Event timeline</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-medium">Time</th>
                  <th className="py-2 pr-4 font-medium">Event</th>
                  <th className="py-2 pr-4 font-medium">Event id</th>
                  <th className="py-2 pr-4 font-medium">Path</th>
                  <th className="py-2 font-medium">CAPI</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {[...log].reverse().map((r) => (
                  <tr key={`${r.eventId}-${r.at}`} className="border-t border-border">
                    <td className="py-2 pr-4">{new Date(r.at).toLocaleTimeString()}</td>
                    <td className="py-2 pr-4">{r.event}</td>
                    <td className="py-2 pr-4 break-all">{r.eventId}</td>
                    <td className="py-2 pr-4 break-all">{r.path}</td>
                    <td className="py-2">{r.suppressed ? "suppressed" : r.mirrored ? "mirrored" : "browser only"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      ) : null}
    </Panel>
  );
}

/* ---------------------------------- page ---------------------------------- */

function CatalogSync() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <PageHeader
          eyebrow="Internal tooling"
          title="Catalog Sync Status"
          sub="Diagnose Meta catalog imports, validate the live product feed, and confirm the Pixel and Conversions API are deduplicating cleanly."
        />
        <div className="max-w-[1100px] mx-auto px-6 pb-24">
          <Tabs defaultValue="logs">
            <TabsList className="mb-8">
              <TabsTrigger value="logs">Import log</TabsTrigger>
              <TabsTrigger value="feed">Feed validator</TabsTrigger>
              <TabsTrigger value="dedupe">Dedupe monitor</TabsTrigger>
            </TabsList>
            <TabsContent value="logs">
              <ImportLogPanel />
            </TabsContent>
            <TabsContent value="feed">
              <FeedValidatorPanel />
            </TabsContent>
            <TabsContent value="dedupe">
              <DedupeMonitorPanel />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
