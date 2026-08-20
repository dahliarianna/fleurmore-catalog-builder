/**
 * Client-side validator for the Meta product feed served at
 * /api/public/catalog.xml. Checks the fields Commerce Manager requires or
 * strongly prefers, so problems surface before an import runs.
 */

export interface FeedItemSummary {
  id: string;
  title: string;
  price: string;
  group: string;
  ownership: string;
  link: string;
  image: string;
  problems: string[];
}

export interface FeedCheck {
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface FeedReport {
  itemCount: number;
  checks: FeedCheck[];
  items: FeedItemSummary[];
  duplicateIds: string[];
  fetchedAt: number;
}

const REQUIRED = ["g:id", "g:title", "g:description", "g:link", "g:image_link", "g:price", "g:availability", "g:condition"];
const RECOMMENDED = [
  "g:item_group_id",
  "g:brand",
  "g:google_product_category",
  "g:identifier_exists",
  "g:shipping",
  "g:custom_label_0",
];

function text(item: Element, tag: string): string {
  const el = item.getElementsByTagName(tag)[0];
  return el?.textContent?.trim() ?? "";
}

export function validateFeedXml(xml: string): FeedReport {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const parseError = doc.getElementsByTagName("parsererror")[0];
  if (parseError) {
    return {
      itemCount: 0,
      checks: [{ label: "XML is well-formed", status: "fail", detail: "The feed did not parse as XML." }],
      items: [],
      duplicateIds: [],
      fetchedAt: Date.now(),
    };
  }

  const itemEls = [...doc.getElementsByTagName("item")];
  const items: FeedItemSummary[] = [];
  const seen = new Map<string, number>();
  const missingRequired = new Map<string, number>();
  const missingRecommended = new Map<string, number>();
  let nonNumericIds = 0;
  let badPrices = 0;
  let badLinks = 0;

  for (const el of itemEls) {
    const problems: string[] = [];
    const id = text(el, "g:id");
    const price = text(el, "g:price");
    const link = text(el, "g:link");

    for (const tag of REQUIRED) {
      if (!text(el, tag)) {
        problems.push(`missing ${tag}`);
        missingRequired.set(tag, (missingRequired.get(tag) ?? 0) + 1);
      }
    }
    for (const tag of RECOMMENDED) {
      if (!text(el, tag) && !el.getElementsByTagName(tag)[0]) {
        missingRecommended.set(tag, (missingRecommended.get(tag) ?? 0) + 1);
      }
    }
    if (id && !/^\d+$/.test(id)) {
      problems.push("g:id is not a numeric variant id (Pixel content_ids will not match)");
      nonNumericIds += 1;
    }
    if (price && !/^\d+\.\d{2} [A-Z]{3}$/.test(price)) {
      problems.push(`price "${price}" is not in "12.34 USD" format`);
      badPrices += 1;
    }
    if (link && !/^https:\/\/fleurmore\.com\//.test(link)) {
      problems.push("link is not an absolute https://fleurmore.com URL");
      badLinks += 1;
    }
    if (id) seen.set(id, (seen.get(id) ?? 0) + 1);

    items.push({
      id,
      title: text(el, "g:title"),
      price,
      group: text(el, "g:item_group_id"),
      ownership: text(el, "g:custom_label_0"),
      link,
      image: text(el, "g:image_link"),
      problems,
    });
  }

  const duplicateIds = [...seen.entries()].filter(([, n]) => n > 1).map(([id]) => id);

  const checks: FeedCheck[] = [
    {
      label: "XML is well-formed",
      status: "pass",
      detail: `Parsed ${itemEls.length} <item> entries.`,
    },
    {
      label: "Items present",
      status: itemEls.length > 0 ? "pass" : "fail",
      detail: itemEls.length > 0 ? `${itemEls.length} items in the feed.` : "The feed returned no items.",
    },
    {
      label: "Required fields on every item",
      status: missingRequired.size === 0 ? "pass" : "fail",
      detail:
        missingRequired.size === 0
          ? "All required Meta fields present."
          : [...missingRequired].map(([t, n]) => `${t}: ${n} item(s)`).join(", "),
    },
    {
      label: "Recommended ads-ready fields",
      status: missingRecommended.size === 0 ? "pass" : "warn",
      detail:
        missingRecommended.size === 0
          ? "Category, identifiers, shipping and labels all present."
          : [...missingRecommended].map(([t, n]) => `${t}: ${n} item(s)`).join(", "),
    },
    {
      label: "g:id matches Pixel content_ids",
      status: nonNumericIds === 0 ? "pass" : "fail",
      detail:
        nonNumericIds === 0
          ? "Every g:id is a numeric Shopify variant id, the same value the Pixel and CAPI send."
          : `${nonNumericIds} item(s) use a non-numeric id.`,
    },
    {
      label: "Unique item ids",
      status: duplicateIds.length === 0 ? "pass" : "fail",
      detail:
        duplicateIds.length === 0
          ? "No duplicate g:id values."
          : `Duplicates: ${duplicateIds.slice(0, 10).join(", ")}`,
    },
    {
      label: "Price format",
      status: badPrices === 0 ? "pass" : "fail",
      detail: badPrices === 0 ? 'All prices use "12.34 USD".' : `${badPrices} item(s) have a malformed price.`,
    },
    {
      label: "Absolute product links",
      status: badLinks === 0 ? "pass" : "fail",
      detail: badLinks === 0 ? "All links point at https://fleurmore.com." : `${badLinks} item(s) have a bad link.`,
    },
  ];

  return { itemCount: itemEls.length, checks, items, duplicateIds, fetchedAt: Date.now() };
}

export async function fetchAndValidateFeed(): Promise<FeedReport> {
  const res = await fetch("/api/public/catalog.xml", { headers: { Accept: "application/xml" } });
  if (!res.ok) throw new Error(`Feed request failed with ${res.status}`);
  return validateFeedXml(await res.text());
}
