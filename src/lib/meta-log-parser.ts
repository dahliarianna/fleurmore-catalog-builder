/**
 * Parses pasted Meta Commerce Manager import logs (CSV, TSV, or plain text)
 * into a structured report of errors/warnings with suggested fixes.
 *
 * Commerce Manager exports vary a lot between accounts, so the parser is
 * intentionally forgiving: it splits into rows, pulls out any item id it can
 * find, and matches the message text against a table of known issues.
 */

export type IssueSeverity = "error" | "warning" | "info";

export interface ParsedIssue {
  severity: IssueSeverity;
  /** Short human title for the issue. */
  title: string;
  /** Raw message text from the log. */
  message: string;
  /** Item / retailer ids the message referenced. */
  itemIds: string[];
  /** What to change, in Fleurmore terms. */
  fix: string;
  /** Number of log rows collapsed into this issue. */
  count: number;
}

export interface ParsedLogReport {
  rows: number;
  issues: ParsedIssue[];
  errorCount: number;
  warningCount: number;
  unmatched: string[];
}

interface Rule {
  title: string;
  test: RegExp;
  severity: IssueSeverity;
  fix: string;
}

/** Known Commerce Manager messages mapped to the fix in this project. */
const RULES: Rule[] = [
  {
    title: "Missing unique identifier (GTIN/MPN/brand)",
    test: /unique identifi|gtin|mpn|barcode/i,
    severity: "warning",
    fix: "The feed already sends g:identifier_exists=no and g:brand=Fleurmore. If this still appears, the catalog was imported before the last feed update — re-fetch the feed in Commerce Manager.",
  },
  {
    title: "Missing or invalid google_product_category",
    test: /google_product_category|product category/i,
    severity: "warning",
    fix: "Feed sends \"Home & Garden > Decor > Artificial Flowers\". If rejected, replace it with the numeric Google taxonomy id in catalog.xml.",
  },
  {
    title: "Missing or invalid shipping",
    test: /shipping/i,
    severity: "warning",
    fix: "Feed sends a flat US rate of 9.99 USD (4.99 USD for gift bouquets). Add extra <g:shipping> blocks per country/region in catalog.xml if you ship outside the US.",
  },
  {
    title: "Image could not be fetched or is too small",
    test: /image(_link)?.*(fetch|download|small|invalid|resolution|size)|cannot.*image/i,
    severity: "error",
    fix: "Shopify CDN image is missing or under 500x500. Re-upload a larger primary image for that product in Shopify; the feed pulls the first product image.",
  },
  {
    title: "Invalid or unreachable link",
    test: /\blink\b.*(invalid|unreachable|404|redirect|crawl)|landing page/i,
    severity: "error",
    fix: "Feed links to https://fleurmore.com/flowers/<handle>. Confirm the product handle still exists — renaming a product in Shopify changes the URL.",
  },
  {
    title: "Missing or malformed price",
    test: /price/i,
    severity: "error",
    fix: "Price must be \"12.34 USD\". Items with a zero price are dropped from the feed — check that the variant has a price in Shopify.",
  },
  {
    title: "Availability mismatch",
    test: /availability|out of stock|in stock/i,
    severity: "warning",
    fix: "Availability follows Shopify's availableForSale. Enable \"continue selling when out of stock\" for made-to-order items so they stay in stock.",
  },
  {
    title: "Duplicate item id",
    test: /duplicate/i,
    severity: "error",
    fix: "Two rows share one g:id. The feed keys g:id on the numeric Shopify variant id, so duplicates usually mean two feed sources are connected to the same catalog — remove the older one.",
  },
  {
    title: "Missing title or description",
    test: /\b(title|description)\b.*(missing|empty|short|long|required)/i,
    severity: "warning",
    fix: "Titles come from the Shopify product name plus \"— Rental\"/\"— Purchase\"; descriptions from the product blurb (truncated to 4900 chars). Fill in the product description in Shopify.",
  },
  {
    title: "Item rejected by policy review",
    test: /policy|rejected|not approved|disapprov/i,
    severity: "error",
    fix: "Policy rejections must be appealed in Commerce Manager — no feed change fixes them. Check for wording implying medical or event-guarantee claims in the product description.",
  },
  {
    title: "Missing item_group_id / variant grouping",
    test: /item_group_id|group/i,
    severity: "warning",
    fix: "Rent and Buy rows of one product share the numeric product id as g:item_group_id. Single-variant bouquets are buy-only, so they legitimately have one row per group.",
  },
  {
    title: "Missing condition",
    test: /condition/i,
    severity: "warning",
    fix: "Feed hardcodes condition=new for every item; re-fetch the feed if this is still reported.",
  },
];

const HEADER_HINT = /(^|[,\t;])\s*(severity|status|error|warning|message|description|item[_ ]?id|retailer[_ ]?id)\s*($|[,\t;])/i;

function extractItemIds(line: string): string[] {
  const ids = new Set<string>();
  for (const m of line.matchAll(/\b\d{9,}\b/g)) ids.add(m[0]);
  return [...ids];
}

function severityFromLine(line: string, fallback: IssueSeverity): IssueSeverity {
  if (/\berror(s)?\b|\bfailed\b|\bcritical\b/i.test(line)) return "error";
  if (/\bwarning(s)?\b|\bwarn\b/i.test(line)) return "warning";
  return fallback;
}

export function parseMetaImportLog(raw: string): ParsedLogReport {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const grouped = new Map<string, ParsedIssue>();
  const unmatched: string[] = [];
  let rows = 0;

  for (const line of lines) {
    if (rows === 0 && HEADER_HINT.test(line) && !/\d{6,}/.test(line)) continue; // header row
    rows += 1;

    const rule = RULES.find((r) => r.test.test(line));
    if (!rule) {
      if (unmatched.length < 50) unmatched.push(line);
      continue;
    }

    const severity = severityFromLine(line, rule.severity);
    const key = `${rule.title}|${severity}`;
    const existing = grouped.get(key);
    const itemIds = extractItemIds(line);
    if (existing) {
      existing.count += 1;
      for (const id of itemIds) {
        if (!existing.itemIds.includes(id) && existing.itemIds.length < 100) existing.itemIds.push(id);
      }
    } else {
      grouped.set(key, {
        severity,
        title: rule.title,
        message: line.slice(0, 400),
        itemIds,
        fix: rule.fix,
        count: 1,
      });
    }
  }

  const order: Record<IssueSeverity, number> = { error: 0, warning: 1, info: 2 };
  const issues = [...grouped.values()].sort(
    (a, b) => order[a.severity] - order[b.severity] || b.count - a.count,
  );

  return {
    rows,
    issues,
    errorCount: issues.filter((i) => i.severity === "error").reduce((n, i) => n + i.count, 0),
    warningCount: issues.filter((i) => i.severity === "warning").reduce((n, i) => n + i.count, 0),
    unmatched,
  };
}
