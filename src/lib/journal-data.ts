import { images } from "@/components/shop-data";

export type JournalPost = {
  slug: string;
  category: "Planning Guides";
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
] as const;

export const journalPosts: JournalPost[] = [
{
  slug: "wedding-planning-timeline",
  category: "Planning Guides",
  title: "A realistic wedding planning timeline, from venue search to wedding week.",
  excerpt:
    "Not everything needs to be decided the moment you get engaged. Here is what actually matters at each stage of planning — and what can wait.",
  read: "8 min read",
  img: images.journal1,
  featured: true,
  sections: [
    {
      heading: "12 to 14 months out — build the foundation",
      body: [
        "Start with the decisions that affect everything else: budget, approximate guest count, location and venue. You do not need to know your exact centerpiece style or floral recipe yet. First, decide how large the celebration will be and where it will take place.",
        "Once the venue and date are confirmed, begin securing vendors whose availability is limited, particularly your planner, photographer, videographer, entertainment and other priority vendors.",
      ],
    },
    {
      heading: "9 to 12 months out — shape the overall vision",
      body: [
        "This is a good time to move from general inspiration into a clearer visual direction. Instead of collecting hundreds of unrelated images, look for the details that repeatedly catch your attention: soft garden arrangements, sculptural florals, antique details, clean modern tables or a particular color combination.",
        "Your venue should influence the design. A garden ceremony, hotel ballroom and intimate restaurant wedding all call for different proportions, layouts and levels of decoration.",
      ],
    },
    {
      heading: "6 to 9 months out — plan the guest experience",
      body: [
        "Begin working through the wedding as your guests will experience it: arrival, ceremony, cocktail hour, dinner and reception. Decide where you want the strongest visual moments rather than placing décor everywhere simply because space exists.",
        "This is also the right time to identify your main floral moments, which may include the ceremony entrance, aisle, altar or backdrop, bouquets, cocktail areas, guest tables, sweetheart table, bar, cake table and welcome display.",
      ],
    },
    {
      heading: "4 to 6 months out — confirm the design details",
      body: [
        "By now, table sizes, linens, chairs, candles, vessels, signage and major rentals should begin working together as one design. Your floral selections should complement these pieces rather than being chosen in isolation.",
        "Pay close attention to scale. A centerpiece that looks substantial in a product photo can feel small on a large reception table, while an arrangement that works beautifully indoors may disappear against a wide outdoor ceremony backdrop.",
      ],
    },
    {
      heading: "3 to 4 months out — build the event timeline",
      body: [
        "Work with your planner or coordinator to establish the flow of the day, including vendor arrival, getting ready, photography, ceremony, cocktail hour, dinner, speeches, dancing and breakdown.",
        "Once the schedule becomes more concrete, it is easier to identify which spaces need to be fully styled before guests arrive and whether any décor or floral pieces will be moved from one part of the event to another.",
      ],
    },
    {
      heading: "6 to 10 weeks out — finalize the guest-facing details",
      body: [
        "Finalize signage, menus, seating plans, ceremony programs and other printed details. Your floral plan should also be close to complete, including quantities for bouquets, ceremony pieces, centerpieces and accent arrangements.",
        "Avoid adding décor simply to fill empty space. A few well-scaled, intentional focal points usually create a stronger impression than many small pieces competing for attention.",
      ],
    },
    {
      heading: "3 to 4 weeks out — confirm final numbers",
      body: [
        "Once RSVPs are substantially complete, finalize guest count, seating, table quantities and catering numbers. Update your floral and rental teams if the floor plan or number of tables has changed.",
        "This is a good point to edit rather than expand. Remove details that no longer serve the overall design and make sure every remaining piece has a clear purpose.",
      ],
    },
    {
      heading: "Wedding week — stop redesigning and start executing",
      body: [
        "Confirm vendor contacts, arrival windows, transportation, personal items, final payments and rehearsal details. At this stage, the goal is not to redesign the wedding. It is to make sure the plan you already created can be executed smoothly.",
        "Trust the decisions you made earlier. A wedding usually feels most cohesive when the final week is spent coordinating rather than introducing last-minute ideas.",
      ],
    },
  ],
},
{
  slug: "birthday-private-event-budget-guide",
  category: "Planning Guides",
  title: "How to budget for a private event — and where the money actually matters.",
  excerpt:
    "A beautiful birthday or private dinner does not require spending equally on everything. Start with the experience you want to create, then put the budget where guests will actually feel it.",
  read: "6 min read",
  img: images.journal2,
  featured: false,
  sections: [
    {
      heading: "Start with the total, not the shopping list",
      body: [
        "Before choosing flowers, menus, linens or signage, decide what you are genuinely comfortable spending on the event as a whole. It is much easier to make good design decisions when every new idea has to fit inside an existing number.",
        "Keep a small portion of the budget unassigned at the beginning. Last-minute guest changes, delivery fees, service charges, extra rentals and small forgotten details have a way of appearing near the end. A little breathing room keeps those expenses from turning into a stressful surprise.",
      ],
    },
    {
      heading: "Choose your top two priorities",
      body: [
        "Most private events do not need to be exceptional in every category. Decide which two or three elements matter most to you before you start spending.",
        "For a dinner party, that might be food and a beautifully styled table. For a milestone birthday, it might be entertainment and one dramatic floral moment. For an intimate celebration at home, you may care most about flowers, candlelight and photography.",
        "Spend confidently on the things that shape the experience, then keep the supporting details simpler.",
      ],
    },
    {
      heading: "A useful starting point for the budget",
      body: [
        "There is no universal formula, but a practical starting point is to give the largest portion of the budget to the venue, food and drinks, followed by the elements that create atmosphere such as florals, rentals, lighting and entertainment.",
        "For many private events, you might begin by thinking in broad ranges: roughly 40–55% for venue, food and beverages; 15–25% for décor, florals and rentals; 10–20% for entertainment or photography; and the remaining amount for desserts, stationery, favors, transportation and unexpected costs.",
        "These are planning ranges rather than rules. A dinner at home may have no venue cost at all, while an entertainment-focused birthday may dedicate far more of the budget to music or production.",
      ],
    },
    {
      heading: "Spend more where guests naturally look",
      body: [
        "You rarely need flowers or décor in every part of the room. Look at the event through your guests' eyes and identify the places they will enter, gather, sit and photograph.",
        "The entrance, dining table, bar, cake display or one statement arrangement can carry far more visual weight than a collection of small decorative pieces scattered throughout the venue.",
        "Concentrating the budget usually makes an event feel more intentional — and often more luxurious — than trying to decorate every available surface.",
      ],
    },
    {
      heading: "Do not let the centerpiece consume the table",
      body: [
        "When budgeting for florals, scale matters as much as quantity. A larger arrangement is not automatically a better investment if it leaves no room for food, glassware or conversation.",
        "For seated dinners, consider the entire tablescape together: flowers, candles, linens, plates, glassware and the table itself. Sometimes several restrained arrangements create a richer setting than one oversized centerpiece.",
        "For cocktail-style parties, you may be better served by placing the floral budget into one or two focal installations and keeping smaller tables very simple.",
      ],
    },
    {
      heading: "Know where it is easy to overspend",
      body: [
        "Small extras can quietly become a large portion of the final bill. Personalized favors, elaborate menus, specialty napkins, custom signage, decorative props and one-time-use accessories are easy to add individually because each one feels relatively inexpensive.",
        "Before purchasing an extra detail, ask whether guests will notice it, use it or remember it. If the answer is no, that money may have more impact when added to the food, flowers, lighting or entertainment.",
      ],
    },
    {
      heading: "Rent before you buy for one-night details",
      body: [
        "For items you only need for a few hours, rental can often make more sense than purchasing. Vessels, candleholders, linens, specialty furniture and floral décor can quickly create storage and resale problems after the celebration ends.",
        "Rental also makes it easier to choose pieces for the specific scale and style of the event rather than compromising because you are trying to purchase something you will eventually need to keep.",
      ],
    },
    {
      heading: "Be careful with DIY savings",
      body: [
        "DIY can absolutely reduce costs, but only when the project is simple enough to execute without creating another job on event day.",
        "Before deciding to make something yourself, calculate the materials, tools, transportation, setup time and the person who will actually be responsible for completing it. A project that saves a little money but requires six hours of setup on the morning of the party may not be a meaningful saving.",
        "DIY works best for details that can be completed well in advance and transported easily.",
      ],
    },
    {
      heading: "Save on quantity, not on intention",
      body: [
        "When the budget begins to feel stretched, resist the urge to make every category slightly cheaper. Instead, remove the least important elements entirely and protect the pieces that matter most.",
        "Six thoughtful details will usually create a stronger event than twenty compromised ones. A beautiful table, good food, flattering lighting and one memorable floral moment can be enough.",
      ],
    },
    {
      heading: "Keep a 5 to 10 percent cushion",
      body: [
        "Try not to allocate every dollar at the beginning. Keeping roughly five to ten percent of the total budget available for final adjustments gives you room for guest-count changes, delivery charges, additional rentals and details you could not reasonably predict months earlier.",
        "If you reach the final week without needing that cushion, even better. You can keep the savings or use a portion of it for one final upgrade that genuinely improves the event.",
      ],
    },
  ],
},
{
  slug: "corporate-brand-event-planning-timeline",
  category: "Planning Guides",
  title: "A practical planning timeline for corporate and brand events.",
  excerpt:
    "A polished company event starts with purpose, not décor. Here is how to plan the venue, guest experience, production and styling in the right order.",
  read: "6 min read",
  img: images.journal3,
  featured: false,
  sections: [
    {
      heading: "6 to 9 months out — define why the event exists",
      body: [
        "For larger events, begin with the business objective, audience, expected attendance, budget and internal approval process. A product launch, executive dinner, employee celebration and networking reception may require completely different environments.",
        "Choose a venue that supports the purpose of the event rather than selecting a beautiful space first and trying to force the program into it later.",
      ],
    },
    {
      heading: "4 to 6 months out — secure production and major vendors",
      body: [
        "Depending on the event, this may include catering, AV, production, entertainment, photography, florals, rentals, registration, transportation and security.",
        "Develop a preliminary floor plan early. Staging, bars, signage, lounge furniture, floral installations and brand activations all require physical space, and solving those relationships on paper is much easier than solving them during setup.",
      ],
    },
    {
      heading: "2 to 4 months out — develop the visual direction",
      body: [
        "Corporate styling does not have to feel overly corporate. Florals and softer decorative elements can make a branded environment feel welcoming while still supporting the identity of the company.",
        "If your brand uses a difficult or highly saturated color, do not force every flower to match it exactly. Signage, lighting, linens and printed materials can carry brand colors while the florals complement them more naturally.",
      ],
    },
    {
      heading: "4 to 8 weeks out — confirm the operational details",
      body: [
        "Finalize registration, catering numbers, floor plan, AV requirements, signage, floral quantities, staffing and delivery procedures.",
        "Confirm loading access with the venue. Corporate spaces frequently have stricter rules involving loading docks, freight elevators, certificates of insurance, setup windows and breakdown deadlines.",
      ],
    },
    {
      heading: "1 to 2 weeks out — build the run of show",
      body: [
        "Create a detailed schedule covering vendor arrival, setup, sound checks, speaker arrival, registration, program start, food service, presentations, entertainment, event close and breakdown.",
        "Assign a clear person to every major responsibility. The larger the event becomes, the more important it is that vendors and internal teams know exactly who can make decisions on site.",
      ],
    },
  ],
},
  // {
  //   slug: "realistic-wedding-floral-budget",
  //   category: "Planning Guides",
  //   title: "The realistic wedding floral budget, with actual numbers.",
  //   excerpt:
  //     "What couples expect to spend on flowers, what they actually spend, and where a rental set changes the math the most.",
  //   read: "8 min read",
  //   img: images.colAiry,
  //   sections: [
  //     {
  //       heading: "Start with the piece list, not a percentage",
  //       body: [
  //         "The old advice — spend ten percent of your budget on flowers — tells you nothing, because two weddings with the same headcount can differ fivefold in floral scope. A courthouse ceremony with a bouquet and two bouts is a different project than a barn with twenty-two tables and an arch.",
  //         "Write the piece list first. Then price it. The number you get is your floral budget, and it is defensible.",
  //       ],
  //     },
  //     {
  //       heading: "Where the money actually goes",
  //       body: [
  //         "In traditional fresh florals, the largest line items are almost never the bouquets. They are the installations — arches, altars, hanging pieces — and the table count. A twenty-table reception at a modest per-table price will outspend the entire bridal party three times over.",
  //         "That is exactly where rental changes the math: the pieces with the highest cost per use are the ones you keep for six hours and then throw away.",
  //       ],
  //     },
  //     {
  //       heading: "A worked example",
  //       body: [
  //         "A 120-guest wedding with one bridal bouquet, six bridesmaid bouquets, eight boutonnieres, four corsages, an arch piece, twelve centerpieces and a cake floral runs roughly a third to a half of a comparable fresh quote on the rental model, depending on the palette and how many installation pieces you include.",
  //         "Keep a ten percent contingency. It is almost always spent on late guest-count changes to the table count, not on the personal flowers.",
  //       ],
  //     },
  //     {
  //       heading: "Where to save, where not to",
  //       body: [
  //         "Save on aisle markers, bar florals and welcome-table pieces — they read beautifully at half the density. Do not save on the bouquet you will hold in every single portrait, or on the arch piece at the ceremony, which frames the photos you will actually print.",
  //       ],
  //     },
  //   ],
  // },
  // {
  //   slug: "boutonnieres-that-stay-pinned",
  //   category: "Styling Tips",
  //   title: "Boutonnieres that actually stay pinned.",
  //   excerpt:
  //     "Nine out of ten drooping boutonnieres are a pinning problem, not a flower problem. Here is the fix.",
  //   read: "3 min read",
  //   img: images.prodBout,
  //   sections: [
  //     {
  //       heading: "Pin through the lapel, not the shirt",
  //       body: [
  //         "The boutonniere hangs from the lapel's underside, which means the pin goes in from behind the lapel, through the stem wrap, and back out behind the lapel again. If the pin touches the shirt, it will pull and the piece will rotate all day.",
  //       ],
  //     },
  //     {
  //       heading: "Use two pins at an angle",
  //       body: [
  //         "One pin is a pivot. Two pins crossed in an X behind the stem lock the piece against rotation, which is what actually causes the flower to end up facing the ground by the reception.",
  //       ],
  //     },
  //     {
  //       heading: "Place it high and slightly outward",
  //       body: [
  //         "The bloom sits just below the lapel notch, angled toward the shoulder rather than straight up. This is the position that photographs correctly in a three-quarter portrait, which is how nearly every group photo is framed.",
  //       ],
  //     },
  //     {
  //       heading: "Pin before the jacket goes on",
  //       body: [
  //         "Lay the jacket flat, pin all the boutonnieres in one pass, then hang them. It takes four minutes for a whole party and saves you doing it one-handed in a hallway.",
  //       ],
  //     },
  //   ],
  // },
  // {
  //   slug: "reuse-bridesmaid-bouquets-at-the-reception",
  //   category: "Styling Tips",
  //   title: "Three ways to reuse bridesmaid bouquets at the reception.",
  //   excerpt:
  //     "You already have six coordinated arrangements. Do not leave them on the floor behind the altar.",
  //   read: "4 min read",
  //   img: images.prodBridesmaid,
  //   sections: [
  //     {
  //       heading: "1. Drop them into bud vases on the head table",
  //       body: [
  //         "Six bouquets in six weighted vases become an instant runner for the sweetheart or head table. Assign one person to move them during cocktail hour and the whole switch takes five minutes.",
  //       ],
  //     },
  //     {
  //       heading: "2. Flank the cake or the welcome sign",
  //       body: [
  //         "Two bouquets on either side of the cake table read as a designed pairing, especially if the cake florals share the palette. The same trick works at the welcome sign and the guestbook.",
  //       ],
  //     },
  //     {
  //       heading: "3. Line the bar or the dessert ledge",
  //       body: [
  //         "Low bouquets spaced along a bar top add color at eye level, where guests actually stand. Keep them behind the service line so they do not compete with glassware.",
  //       ],
  //     },
  //     {
  //       heading: "Tell someone in advance",
  //       body: [
  //         "The reason this rarely happens is logistical, not aesthetic. Put the move on the timeline, name the person doing it, and stage the vases before the ceremony.",
  //       ],
  //     },
  //   ],
  // },
  // {
  //   slug: "bordeaux-fall-palette",
  //   category: "Design Studio",
  //   title: "Why we are obsessed with bordeaux this fall.",
  //   excerpt: "How a single deep red changes the way an entire reception reads under candlelight.",
  //   read: "4 min read",
  //   img: images.colAtelier,
  //   sections: [
  //     {
  //       heading: "Deep colors need warm light",
  //       body: [
  //         "Bordeaux photographs almost black under cool daylight and turns velvety under candlelight and warm bulbs. If your reception is lit warm, a deep palette gains depth that pastels simply cannot produce.",
  //       ],
  //     },
  //     {
  //       heading: "Break it with one bright note",
  //       body: [
  //         "An all-bordeaux set can flatten. We nearly always add a single lighter accent — cream, dusty gold, or a pale peach — at roughly one stem in five, purely to give the eye a place to land.",
  //       ],
  //     },
  //     {
  //       heading: "Watch the linen",
  //       body: [
  //         "Deep florals on a dark linen disappear in photos. Bordeaux wants ivory, oatmeal or raw stone underneath it. The linen decision is a floral decision.",
  //       ],
  //     },
  //   ],
  // },
  // {
  //   slug: "hudson-valley-garden-ceremony",
  //   category: "Real Weddings",
  //   title: "A garden ceremony in the Hudson Valley.",
  //   excerpt: "Ninety guests, one stone terrace, and an ivory-and-green set that arrived on a Wednesday.",
  //   read: "6 min read",
  //   img: images.prodCeremony,
  //   sections: [
  //     {
  //       heading: "The brief",
  //       body: [
  //         "The couple wanted the ceremony to look like the garden it stood in — nothing that announced itself as 'wedding florals.' Ivory, cream and four kinds of green, with no pink anywhere.",
  //       ],
  //     },
  //     {
  //       heading: "What we sent",
  //       body: [
  //         "A loose hand-tied bridal bouquet, five bridesmaid posies at two-thirds scale, an asymmetric altar arrangement weighted to the left of the stone arch, nine low centerpieces and a small cake floral.",
  //         "The asymmetry was deliberate: the terrace had a mature tree on the right side, and a symmetrical altar would have fought it.",
  //       ],
  //     },
  //     {
  //       heading: "The part that mattered",
  //       body: [
  //         "Everything arrived Wednesday and was staged Thursday, which meant the Friday rehearsal ran with the actual florals in place. That is the single biggest practical advantage couples report: the flowers stop being a wedding-morning unknown.",
  //       ],
  //     },
  //   ],
  // },
];

export const featuredPost = journalPosts.find((p) => p.featured) ?? journalPosts[0];

export function getPost(slug: string) {
  return journalPosts.find((p) => p.slug === slug);
}
