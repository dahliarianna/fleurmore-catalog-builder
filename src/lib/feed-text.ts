/**
 * Description sanitizer shared by the storefront and the Meta catalog feed.
 *
 * Shopify descriptions are authored in the rich-text editor, so they arrive with
 * markup, HTML entities, smart punctuation and occasional promotional phrasing.
 * Meta rejects or down-ranks items whose description contains markup or
 * superlative marketing claims, so both surfaces read from one sanitizer.
 */

/** Phrases Meta treats as promotional claims rather than product description. */
const PROMOTIONAL_PATTERNS: RegExp[] = [
  /\bbest[- ]sell(?:ing|er)s?\b/gi,
  /\bbest[- ]seller\b/gi,
  /\btop[- ]rated\b/gi,
  /\b#\s?1\b/g,
  /\bguaranteed\b/gi,
  /\bfree shipping\b/gi,
  /\bbuy now\b/gi,
  /\border today\b/gi,
  /\blimited time\b/gi,
  /\bon sale\b/gi,
  /\b\d{1,3}%\s?off\b/gi,
  /\bclick (?:here|below)\b/gi,
];

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&rsquo;": "'",
  "&lsquo;": "'",
  "&rdquo;": '"',
  "&ldquo;": '"',
};

function decodeEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&[a-z]+;|&#39;/gi, (m) => ENTITIES[m.toLowerCase()] ?? m);
}

/** Strips markup and normalizes whitespace/punctuation. Safe for plain text UI. */
export function stripHtml(input: string): string {
  return decodeEntities(
    input
      .replace(/<\s*br\s*\/?>/gi, " ")
      .replace(/<\/(?:p|div|li|h[1-6])>/gi, " ")
      .replace(/<[^>]*>/g, " "),
  )
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Feed-safe description: plain text, no promotional claims, no stray
 * punctuation left behind by removals, capped to Meta's 5,000 character limit.
 */
export function sanitizeFeedDescription(input: string, max = 4900): string {
  let out = stripHtml(input);
  for (const pattern of PROMOTIONAL_PATTERNS) out = out.replace(pattern, "");
  out = out
    .replace(/\s+([,.;:!])/g, "$1")
    .replace(/([,;:])\s*([,.;:])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+—\s+—/g, " —")
    .replace(/!{2,}/g, "!")
    // Removing a phrase can leave the wrong article ("a artificial"): fix it.
    .replace(/\b(a|an|A|An) ([A-Za-z]+)/g, (_m, article: string, word: string) => {
      const needsAn = /^[aeiou]/i.test(word);
      const fixed = needsAn ? "an" : "a";
      const cased = /^[A-Z]/.test(article) ? fixed[0].toUpperCase() + fixed.slice(1) : fixed;
      return `${cased} ${word}`;
    })
    .trim();
  if (out.length <= max) return out;
  const cut = out.slice(0, max);
  const stop = cut.lastIndexOf(". ");
  return (stop > max * 0.6 ? cut.slice(0, stop + 1) : cut).trim();
}

/** True when the text still contains markup — used by the feed validator. */
export function containsMarkup(input: string): boolean {
  return /<[a-z/][^>]*>/i.test(input) || /&[a-z]+;/i.test(input);
}

/** True when the text still contains promotional claims Meta flags. */
export function containsPromotionalClaims(input: string): boolean {
  return PROMOTIONAL_PATTERNS.some((p) => {
    p.lastIndex = 0;
    return p.test(input);
  });
}
