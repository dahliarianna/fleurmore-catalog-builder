import { images } from "@/components/shop-data";

export type JournalPost = {
  slug: string;
  category: "Planning Guides" | "Styling Tips" | "Real Weddings" | "Design Studio";
  title: string;
  excerpt: string;
  read: string;
  img: string;
  featured?: boolean;
  sections: { heading: string; body: string[] }[];
};

export const journalCategories = [
  "All",
  "Planning Guides",
  "Styling Tips",
  "Real Weddings",
  "Design Studio",
] as const;

export const journalPosts: JournalPost[] = [
  {
    slug: "18-month-floral-countdown",
    category: "Planning Guides",
    title: "The 18-month floral countdown, one milestone at a time.",
    excerpt:
      "The single most-asked question we get from newly-engaged couples: when do I actually book the flowers? Here's the answer, month by month.",
    read: "7 min read",
    img: images.prodBridal,
    featured: true,
    sections: [
      {
        heading: "18 to 12 months out — hold the date",
        body: [
          "Florals are the one wedding category where booking early costs you nothing and buys you everything. Reserving your date with Fleurmore locks in the pieces you want before peak-season weekends fill, and the deposit is fully refundable until 60 days out.",
          "At this stage you do not need a final piece list, a color story, or even a venue floor plan. You need a date and a rough headcount. Everything else can move.",
        ],
      },
      {
        heading: "12 to 6 months out — build the color story",
        body: [
          "This is the fun part. Collect twenty images you love and look for the color that repeats. Nine times out of ten a couple who thinks they want 'all white' is actually drawn to ivory with a warm green edge — and that distinction changes every piece in the set.",
          "Use the color filter in the shop to see everything in a palette at once. If two families keep showing up in your pins, that is not indecision; it is a two-tone palette, and it usually photographs better than a single note.",
        ],
      },
      {
        heading: "6 to 3 months out — assign a piece to every person",
        body: [
          "Walk the day in order: getting ready, portraits, ceremony, cocktail hour, reception, send-off. Every moment that will be photographed gets a floral decision, even if the decision is 'nothing here.'",
          "The list most couples forget: mothers and grandmothers, the officiant, the guestbook or welcome table, the bar, and the cake. None of them are large pieces, and all of them show up in the album.",
        ],
      },
      {
        heading: "60 days out — final review",
        body: [
          "Piece counts, stem swaps and sizing all lock at 60 days, and the final invoice goes out. After this point we are producing and staging your specific set, so treat the 60-day mark as your real deadline rather than the wedding date.",
        ],
      },
      {
        heading: "Wedding week — and the Monday after",
        body: [
          "Your florals arrive two days before the wedding, already styled, in reusable crates. Unpack them, fluff, and set them somewhere cool and out of the sun.",
          "The Monday after, everything goes back in the same crate with the prepaid label. That is the entire return process — no vases to chase, no dumpster full of wilted stems.",
        ],
      },
    ],
  },
  {
    slug: "realistic-wedding-floral-budget",
    category: "Planning Guides",
    title: "The realistic wedding floral budget, with actual numbers.",
    excerpt:
      "What couples expect to spend on flowers, what they actually spend, and where a rental set changes the math the most.",
    read: "8 min read",
    img: images.colAiry,
    sections: [
      {
        heading: "Start with the piece list, not a percentage",
        body: [
          "The old advice — spend ten percent of your budget on flowers — tells you nothing, because two weddings with the same headcount can differ fivefold in floral scope. A courthouse ceremony with a bouquet and two bouts is a different project than a barn with twenty-two tables and an arch.",
          "Write the piece list first. Then price it. The number you get is your floral budget, and it is defensible.",
        ],
      },
      {
        heading: "Where the money actually goes",
        body: [
          "In traditional fresh florals, the largest line items are almost never the bouquets. They are the installations — arches, altars, hanging pieces — and the table count. A twenty-table reception at a modest per-table price will outspend the entire bridal party three times over.",
          "That is exactly where rental changes the math: the pieces with the highest cost per use are the ones you keep for six hours and then throw away.",
        ],
      },
      {
        heading: "A worked example",
        body: [
          "A 120-guest wedding with one bridal bouquet, six bridesmaid bouquets, eight boutonnieres, four corsages, an arch piece, twelve centerpieces and a cake floral runs roughly a third to a half of a comparable fresh quote on the rental model, depending on the palette and how many installation pieces you include.",
          "Keep a ten percent contingency. It is almost always spent on late guest-count changes to the table count, not on the personal flowers.",
        ],
      },
      {
        heading: "Where to save, where not to",
        body: [
          "Save on aisle markers, bar florals and welcome-table pieces — they read beautifully at half the density. Do not save on the bouquet you will hold in every single portrait, or on the ceremony backdrop, which frames the photos you will actually print.",
        ],
      },
    ],
  },
  {
    slug: "sweetheart-swag-in-15-minutes",
    category: "Styling Tips",
    title: "How to style a sweetheart swag in 15 minutes.",
    excerpt:
      "The head table piece that reads as a full installation but sets up faster than a centerpiece — if you attach it in the right order.",
    read: "5 min read",
    img: images.prodSwag,
    sections: [
      {
        heading: "What you need",
        body: [
          "The swag itself, six to eight small clamps or zip ties, a length of ribbon in your palette, and one other person. That is it. No foam, no water, no tools.",
        ],
      },
      {
        heading: "Attach from the middle out",
        body: [
          "Find the center of both the table edge and the swag and fasten those two points together first. Every failed swag we have seen started at one end, which pushes all the slack into the other side and produces the dreaded droop.",
          "From the center, work outward in pairs — left, right, left, right — keeping the drape symmetrical as you go.",
        ],
      },
      {
        heading: "Set the drape depth on purpose",
        body: [
          "A swag that hangs a third of the way down the linen looks intentional. One that grazes the floor looks like it slipped. Pin the two outer points slightly higher than the center and let gravity do the shape.",
        ],
      },
      {
        heading: "Finish with the greenery, not the blooms",
        body: [
          "Once the swag is fastened, fluff the foliage forward and the blooms upward toward the camera. Tuck a few trailing stems over the fastening points so the hardware disappears. Then step back six feet — the last five percent of the styling is always judged from a guest's seat, not from arm's length.",
        ],
      },
    ],
  },
  {
    slug: "boutonnieres-that-stay-pinned",
    category: "Styling Tips",
    title: "Boutonnieres that actually stay pinned.",
    excerpt:
      "Nine out of ten drooping boutonnieres are a pinning problem, not a flower problem. Here is the fix.",
    read: "3 min read",
    img: images.prodBout,
    sections: [
      {
        heading: "Pin through the lapel, not the shirt",
        body: [
          "The boutonniere hangs from the lapel's underside, which means the pin goes in from behind the lapel, through the stem wrap, and back out behind the lapel again. If the pin touches the shirt, it will pull and the piece will rotate all day.",
        ],
      },
      {
        heading: "Use two pins at an angle",
        body: [
          "One pin is a pivot. Two pins crossed in an X behind the stem lock the piece against rotation, which is what actually causes the flower to end up facing the ground by the reception.",
        ],
      },
      {
        heading: "Place it high and slightly outward",
        body: [
          "The bloom sits just below the lapel notch, angled toward the shoulder rather than straight up. This is the position that photographs correctly in a three-quarter portrait, which is how nearly every group photo is framed.",
        ],
      },
      {
        heading: "Pin before the jacket goes on",
        body: [
          "Lay the jacket flat, pin all the boutonnieres in one pass, then hang them. It takes four minutes for a whole party and saves you doing it one-handed in a hallway.",
        ],
      },
    ],
  },
  {
    slug: "reuse-bridesmaid-bouquets-at-the-reception",
    category: "Styling Tips",
    title: "Three ways to reuse bridesmaid bouquets at the reception.",
    excerpt:
      "You already have six coordinated arrangements. Do not leave them on the floor behind the altar.",
    read: "4 min read",
    img: images.prodBridesmaid,
    sections: [
      {
        heading: "1. Drop them into bud vases on the head table",
        body: [
          "Six bouquets in six weighted vases become an instant runner for the sweetheart or head table. Assign one person to move them during cocktail hour and the whole switch takes five minutes.",
        ],
      },
      {
        heading: "2. Flank the cake or the welcome sign",
        body: [
          "Two bouquets on either side of the cake table read as a designed pairing, especially if the cake florals share the palette. The same trick works at the welcome sign and the guestbook.",
        ],
      },
      {
        heading: "3. Line the bar or the dessert ledge",
        body: [
          "Low bouquets spaced along a bar top add color at eye level, where guests actually stand. Keep them behind the service line so they do not compete with glassware.",
        ],
      },
      {
        heading: "Tell someone in advance",
        body: [
          "The reason this rarely happens is logistical, not aesthetic. Put the move on the timeline, name the person doing it, and stage the vases before the ceremony.",
        ],
      },
    ],
  },
  {
    slug: "bordeaux-fall-palette",
    category: "Design Studio",
    title: "Why we are obsessed with bordeaux this fall.",
    excerpt: "How a single deep red changes the way an entire reception reads under candlelight.",
    read: "4 min read",
    img: images.colNoir,
    sections: [
      {
        heading: "Deep colors need warm light",
        body: [
          "Bordeaux photographs almost black under cool daylight and turns velvety under candlelight and warm bulbs. If your reception is lit warm, a deep palette gains depth that pastels simply cannot produce.",
        ],
      },
      {
        heading: "Break it with one bright note",
        body: [
          "An all-bordeaux set can flatten. We nearly always add a single lighter accent — cream, dusty gold, or a pale peach — at roughly one stem in five, purely to give the eye a place to land.",
        ],
      },
      {
        heading: "Watch the linen",
        body: [
          "Deep florals on a dark linen disappear in photos. Bordeaux wants ivory, oatmeal or raw stone underneath it. The linen decision is a floral decision.",
        ],
      },
    ],
  },
  {
    slug: "hudson-valley-garden-ceremony",
    category: "Real Weddings",
    title: "A garden ceremony in the Hudson Valley.",
    excerpt: "Ninety guests, one stone terrace, and an ivory-and-green set that arrived on a Wednesday.",
    read: "6 min read",
    img: images.prodCeremony,
    sections: [
      {
        heading: "The brief",
        body: [
          "The couple wanted the ceremony to look like the garden it stood in — nothing that announced itself as 'wedding florals.' Ivory, cream and four kinds of green, with no pink anywhere.",
        ],
      },
      {
        heading: "What we sent",
        body: [
          "A loose hand-tied bridal bouquet, five bridesmaid posies at two-thirds scale, an asymmetric altar arrangement weighted to the left of the stone arch, nine low centerpieces and a small cake floral.",
          "The asymmetry was deliberate: the terrace had a mature tree on the right side, and a symmetrical altar would have fought it.",
        ],
      },
      {
        heading: "The part that mattered",
        body: [
          "Everything arrived Wednesday and was staged Thursday, which meant the Friday rehearsal ran with the actual florals in place. That is the single biggest practical advantage couples report: the flowers stop being a wedding-morning unknown.",
        ],
      },
    ],
  },
];

export const featuredPost = journalPosts.find((p) => p.featured) ?? journalPosts[0];

export function getPost(slug: string) {
  return journalPosts.find((p) => p.slug === slug);
}
