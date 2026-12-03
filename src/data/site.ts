export interface NavChild {
  label: string;
  href: string;
  children?: NavChild[];
}

export interface NavItem {
  label: string;
  href: string;
  highlight?: boolean;
  children?: NavChild[];
}

export const siteConfig = {
  name: "HOODFASH",
  tagline: "Premium Designer Kleding",
  logo: "https://wp.hoodfash.com/wp-content/uploads/2026/08/Header-Logo-18.png",
  paymentIcons:
    "https://wp.hoodfash.com/wp-content/uploads/2026/04/Payment_icons__2_-removebg-preview.png",
  idealMark: "https://wp.hoodfash.com/wp-content/uploads/2026/04/download-5.svg",
  postnlMark: "https://wp.hoodfash.com/wp-content/uploads/2026/11/postnl.png",
  whatsappNumber: "+31 6 44 99 94 98",
  whatsappUrl: "https://wa.me/31644999498",
  whatsappChannel: "https://whatsapp.com/channel/0029VbCftFvG8l5K9ZKtpW0G",
  instagram: "https://www.instagram.com/hoodfashpuntkom/",
  tiktok: "https://www.tiktok.com/@hoodfash.com",
  snapchat: "https://www.snapchat.com/@realfashion70",
  trustpilotUrl: "https://nl.trustpilot.com/review/hoodfash.com",
  trustpilotLogo:
    "https://wp.hoodfash.com/wp-content/mu-plugins/hoodfash-trustpilot/img/trustpilot-logo-black.svg",
  trustpilotScore: 4.9,
  trustpilotReviews: 318,
  happyCustomers: "1000+",
};

export const navigation: NavItem[] = [
  { label: "Nieuw", href: "/collectie/nieuw" },
  {
    label: "Mannen",
    href: "/collectie/mannen",
    children: [
      { label: "Schoenen", href: "/collectie/schoenen-heren" },
      { label: "Winterjassen", href: "/collectie/winterjassen" },
      { label: "High End Shirts", href: "/collectie/high-end-shirts" },
      { label: "T-Shirts", href: "/collectie/t-shirts" },
      { label: "Voetbalshirts", href: "/collectie/voetbalshirts" },
      { label: "Tussenjassen", href: "/collectie/tussenjassen" },
      { label: "Trainingspakken", href: "/collectie/trainingspakken" },
      {
        label: "Truien & Hoodies",
        href: "/collectie/truien-hoodies",
        children: [
          { label: "Truien", href: "/collectie/truien" },
          { label: "Hoodies", href: "/collectie/hoodies" },
        ],
      },
      { label: "Jeans", href: "/collectie/jeans" },
      { label: "Zomerjassen", href: "/collectie/zomerjassen" },
      { label: "Bodywarmers", href: "/collectie/bodywarmers" },
      { label: "Slippers & Sandalen", href: "/collectie/slippers-sandalen" },
    ],
  },
  {
    label: "Dames",
    href: "/collectie/dames",
    children: [
      { label: "Winterjassen Dames", href: "/collectie/winterjassen-dames" },
      { label: "Sieraden", href: "/collectie/sieraden" },
      { label: "Schoenen Dames", href: "/collectie/schoenen-dames" },
      { label: "Tassen", href: "/collectie/dames-tassen" },
    ],
  },
  {
    label: "Accessoires",
    href: "/collectie/accessoires",
    children: [
      { label: "Petten", href: "/collectie/petten" },
      { label: "Brillen", href: "/collectie/zonnebrillen" },
      { label: "Heren Tassen", href: "/collectie/heren-tassen" },
      { label: "Horloges", href: "/collectie/horloges" },
      { label: "Riemen", href: "/collectie/riemen" },
      { label: "Parfums", href: "/collectie/parfums" },
      { label: "Mutsen", href: "/collectie/mutsen" },
    ],
  },
  { label: "Kids", href: "/collectie/kids" },
  {
    label: "-80% Sale",
    href: "/collectie/80-sale",
    highlight: true,
  },
];

export interface HeroSlideV2 {
  /** Small line above the headline, as the live shop runs it. */
  eyebrow?: string;
  /** Each entry is rendered as its own masked line that rises into view. */
  lines: string[];
  /** Set on its own neon panel under the lines, the way the live hero
   *  puts "80% KORTING" in a block of campaign colour. */
  highlight?: string;
  lead?: string;
  image: string;
  imageMobile?: string;
  countdown?: boolean;
  actions: { label: string; href: string; variant: "navy" | "light" }[];
}

export const heroSlides: HeroSlideV2[] = [
  {
    eyebrow: "Cyber December sale",
    lines: ["Profiteer nu"],
    highlight: "4 halen = 3 betalen",
    image: "https://wp.hoodfash.com/wp-content/uploads/2026/10/Moody-Canal-Walk-at-Dusk.png",
    imageMobile:
      "https://wp.hoodfash.com/wp-content/uploads/2026/10/e1f93269-c95c-4e3a-b2c9-d87e4e64884c.png",
    countdown: true,
    actions: [
      { label: "Shop winterjassen", href: "/collectie/winterjassen", variant: "light" },
      { label: "Shop tussenjassen", href: "/collectie/tussenjassen", variant: "light" },
    ],
  },
  {
    eyebrow: "Hood Fash — Nr.1 in kwaliteit",
    lines: ["De nieuwste", "collecties"],
    lead: "Bekijk direct de nieuwste collectie",
    image:
      "https://wp.hoodfash.com/wp-content/uploads/2026/10/644f3d71-79ef-4ff3-801f-dd5cd2d3dc39.png",
    imageMobile:
      "https://wp.hoodfash.com/wp-content/uploads/2026/10/Luxe-modewinkel-met-designermerken.jpg",
    actions: [
      { label: "Shop nieuwe collectie", href: "/collectie/nieuw", variant: "light" },
      { label: "Bekijk alles", href: "/collectie", variant: "light" },
    ],
  },
  {
    eyebrow: "4 Halen = 3 Betalen",
    lines: ["De beste kleding,", "scherpste prijzen"],
    lead: "Premium designer kleding, binnen twee werkdagen bij je thuis.",
    image:
      "https://wp.hoodfash.com/wp-content/uploads/2026/05/8D1E40B5-A7FC-4193-A5BC-C6AB012ECE18.png",
    actions: [
      { label: "Shop sale", href: "/collectie/80-sale", variant: "light" },
      { label: "Shop bestsellers", href: "/collectie/best-verkocht", variant: "light" },
    ],
  },
];

export interface CategoryTile {
  label: string;
  slug: string;
  image: string;
}

const UPLOADS = "https://wp.hoodfash.com/wp-content/uploads";

/** The "Shop per categorie" carousel, in the order the live shop shows it. */
export const categoryTiles: CategoryTile[] = [
  // Shot by the client as cutouts on white. Optimised into /public/categorieen.
  { label: "Winterjassen", slug: "winterjassen", image: "/categorieen/winterjassen.webp" },
  { label: "Tussenjassen", slug: "tussenjassen", image: "/categorieen/tussenjassen.webp" },
  { label: "Zomerjassen", slug: "zomerjassen", image: "/categorieen/zomerjassen.webp" },
  { label: "Bodywarmers", slug: "bodywarmers", image: "/categorieen/bodywarmers.webp" },
  { label: "Trainingspakken", slug: "trainingspakken", image: "/categorieen/trainingspakken.webp" },
  { label: "Hoodies", slug: "hoodies", image: "/categorieen/hoodies.webp" },
  { label: "Truien", slug: "truien", image: "/categorieen/truien.webp" },
  { label: "T-shirts", slug: "t-shirts", image: "/categorieen/t-shirts.webp" },
  { label: "High End Shirts", slug: "high-end-shirts", image: "/categorieen/high-end-shirts.webp" },
  { label: "Voetbalshirts", slug: "voetbalshirts", image: "/categorieen/voetbalshirts.webp" },
  { label: "Jeans", slug: "jeans", image: "/categorieen/jeans.webp" },
  { label: "Schoenen", slug: "schoenen-heren", image: "/categorieen/schoenen-heren.webp" },
  { label: "Slippers & Sandalen", slug: "slippers-sandalen", image: "/categorieen/slippers-sandalen.webp" },
  { label: "Petten", slug: "petten", image: "/categorieen/petten.webp" },
  { label: "Mutsen", slug: "mutsen", image: "/categorieen/mutsen.webp" },
  { label: "Brillen", slug: "zonnebrillen", image: "/categorieen/zonnebrillen.webp" },
  { label: "Horloges", slug: "horloges", image: "/categorieen/horloges.webp" },
  { label: "Heren Tassen", slug: "heren-tassen", image: "/categorieen/heren-tassen.webp" },
  { label: "Parfums", slug: "parfums", image: "/categorieen/parfums.webp" },
  // Nog de foto uit WordPress; wordt /categorieen/riemen.webp zodra de
  // uitgeknipte versie op wit er is, zoals bij de tegels eromheen.
  { label: "Riemen", slug: "riemen", image: `${UPLOADS}/2026/10/images-1.jpeg` },
  { label: "Winterjassen Dames", slug: "winterjassen-dames", image: "/categorieen/winterjassen-dames.webp" },
  { label: "Schoenen Dames", slug: "schoenen-dames", image: "/categorieen/schoenen-dames.webp" },
  { label: "Tassen Dames", slug: "dames-tassen", image: "/categorieen/dames-tassen.webp" },
  { label: "Sieraden", slug: "sieraden", image: "/categorieen/sieraden.webp" },
  { label: "Kids", slug: "kids", image: "/categorieen/kids.webp" },
];

/** Coarse grouping behind the Black Friday category pills. */
export const dealGroups = [
  { label: "Alle", slug: "alle", matches: [] as string[] },
  {
    label: "Jassen",
    slug: "jassen",
    matches: ["winterjassen", "tussenjassen", "zomerjassen", "bodywarmers", "winterjassen-dames"],
  },
  { label: "Trainingspakken", slug: "trainingspakken", matches: ["trainingspakken"] },
  { label: "Schoenen", slug: "schoenen", matches: ["schoenen-heren", "schoenen-dames", "slippers-sandalen"] },
  {
    label: "Kleding",
    slug: "kleding",
    matches: ["truien-hoodies", "hoodies", "truien", "t-shirts", "high-end-shirts", "jeans", "voetbalshirts"],
  },
];

export const sortOptions = [
  { label: "Aanbevolen", value: "featured" },
  { label: "Nieuwste", value: "newest" },
  { label: "Prijs laag - hoog", value: "price-asc" },
  { label: "Prijs hoog - laag", value: "price-desc" },
  { label: "Naam A - Z", value: "title" },
] as const;

export type SortValue = (typeof sortOptions)[number]["value"];

export const filterSizes = [
  "XS", "S", "M", "L", "XL", "XXL",
  "40", "41", "42", "43", "44", "45",
  "28", "30", "32", "34", "36",
  "One Size",
];

export interface UspItem {
  icon: "shield" | "truck" | "gift" | "bolt" | "chat" | "return";
  label: string;
}

/** The strip under the hero — a live marquee, as on the shop. */
export const heroUsps: UspItem[] = [
  { icon: "shield", label: "Betaal veilig met iDEAL" },
  { icon: "truck", label: "Binnen 2 werkdagen in huis" },
  { icon: "gift", label: "4 Halen = 3 Betalen" },
  { icon: "bolt", label: "Cyber December, tot 80% korting" },
  { icon: "return", label: "14 dagen omruilgarantie" },
  { icon: "chat", label: "24/7 WhatsApp support" },
];

export const footerUsps = [
  { icon: "truck" as const, title: "Snelle verzending", text: "Voor 17:00 besteld, binnen 1/2 dagen in huis" },
  { icon: "shield" as const, title: "Veilig betalen", text: "Betaal veilig met iDEAL" },
  { icon: "return" as const, title: "14 dagen omruilen", text: "Verkeerde maat? Binnen 14 dagen ruilen" },
  { icon: "chat" as const, title: "24/7 support", text: "24/7 WhatsApp support" },
];

/**
 * What WooCommerce's shipping zones actually do: free shipping is set at
 * 300 in both zones, and below that the Netherlands pays 9.99 by PostNL.
 *
 * It lived as a 100 in four separate places — this strip, the deal band,
 * the product page and the cart's progress bar — and every one of them
 * promised something the checkout then refused. One number now, so they
 * cannot drift apart again. Change it here when the shop changes it.
 */
export const freeShippingFrom = 300;

export const announcements = [
  "Cyber December sale, tot 80% korting op alles",
  "4 Halen = 3 Betalen op de hele collectie",
  `Gratis verzending vanaf € ${freeShippingFrom}`,
  "Voor 17:00 besteld, morgen in huis",
];

export interface Review {
  author: string;
  title?: string;
  body: string;
  date: string;
  verified?: boolean;
}

/** Verbatim from the shop's Trustpilot feed. */
export const trustpilotReviews: Review[] = [
  {
    author: "Michel",
    date: "december 2026",
    body: "Parajumper donsjas besteld top kwaliteit!!! Heel veel spullen diversen topmerken super snel geleverd. Je wordt op de hoogte gehouden via WhatsApp en e-mail met trackingcode. Zeer goede service.",
  },
  {
    author: "Remy J.",
    date: "december 2026",
    body: "Beste shop om goedkoop je designer spullen aan te schaffen. Heb al meerdere keren schoenen, petjes en jassen besteld en dit zijn zeker aanraders! Top kwaliteit, 1/2 dagen verzending en eerlijke prijzen.",
  },
  {
    author: "Vince B.",
    date: "oktober 2026",
    body: "Prijs-kwaliteitverhouding super goed. Zijn snel met opsturen, goed verpakt en goede communicatie over de levering. De moeite waard om te bestellen, na een paar keer besteld te hebben blijft het goed!",
  },
  {
    author: "Oosterwolde O.",
    date: "oktober 2026",
    body: "Dit moet ik even met jullie delen: ik heb een tas besteld en de manier hoe mijn bestelling is gegaan is echt top. Ik geef hier een 10 op 10 voor. Gaan jullie zo door en mensen: gewoon bestellen.",
  },
  {
    author: "P. H.",
    date: "september 2026",
    body: "In eerste instantie wat terughoudend om te bestellen, maar goh wat een mooie kwaliteit spullen heeft deze webwinkel. Ook de wijze waarop je op de hoogte wordt gehouden van je bestelling en verzending is top.",
  },
  {
    author: "Patrick",
    date: "september 2026",
    body: "Top kwaliteit kleding! Niks op aan te merken. Eerste keer hier besteld, en zeker voor herhaling vatbaar. Levering was ook snel en je wordt goed op de hoogte gehouden via mail, sms en WhatsApp.",
  },
  {
    author: "Marco",
    date: "augustus 2026",
    body: "Mooie nette kleding, goede kwaliteit, goed verpakt. Ben zo tevreden dat ik nog een bestelling heb geplaatst. En ook nog eens snel geleverd. Zeer betrouwbaar.",
  },
  {
    author: "Eddie",
    date: "augustus 2026",
    body: "Hoodfash is een top site. Snelle verzending en goede communicatie. Zeer aan te raden voor betaalbare kleding, schoenen en zonnebrillen.",
  },
];

export const featuredReviews: Review[] = [
  {
    author: "Brian N.",
    title: "T-shirts waaauw",
    body: "Beste site om goedkoop designer shirtjes te halen. Beste kwaliteit en snelle levering.",
    date: "december 2026",
    verified: true,
  },
  {
    author: "Anna H.",
    title: "Geen dropshipping",
    body: "Hoodfash levert in max 2 dagen. Heb net mijn 9de bestelling ontvangen, weer binnen 2 dagen geleverd. Retouren gaat ook altijd heel soepel hier.",
    date: "december 2026",
    verified: true,
  },
  {
    author: "Sami S.",
    title: "Veilig betalen met iDEAL",
    body: "Hoodfash heeft mijn garderobe volledig geüpgraded. De kwaliteit is solide, de designs zijn gedurfd en alles voelt premium aan. Je merkt dat dit merk street culture echt begrijpt.",
    date: "oktober 2026",
    verified: true,
  },
  {
    author: "Aymen E.A.",
    title: "High quality",
    body: "Ik hou ervan hoe uniek de producten van Hoodfash zijn. Elk item springt eruit en de pasvorm is altijd perfect. De verzending was snel en de verpakking netjes en stijlvol.",
    date: "september 2026",
    verified: true,
  },
];

export const footerColumns = [
  {
    title: "Hoodfash",
    links: [
      { label: "Home", href: "/" },
      { label: "Shop", href: "/collectie" },
      { label: "Bestsellers", href: "/collectie/best-verkocht" },
      { label: "Sale", href: "/collectie/80-sale" },
    ],
  },
  {
    title: "Collecties",
    links: [
      { label: "Nieuw", href: "/collectie/nieuw" },
      { label: "Winterjassen", href: "/collectie/winterjassen" },
      { label: "Schoenen", href: "/collectie/schoenen-heren" },
      { label: "Trainingspakken", href: "/collectie/trainingspakken" },
      { label: "Dames", href: "/collectie/dames" },
      { label: "Accessoires", href: "/collectie/accessoires" },
    ],
  },
  {
    title: "Klantenservice",
    links: [
      { label: "Over ons", href: "/over-ons" },
      { label: "Mijn bestelling", href: "/mijn-account" },
      { label: "Veilig betalen", href: "/veilig-betalen" },
      { label: "Verzendbeleid", href: "/verzendbeleid" },
      { label: "Omruilbeleid", href: "/retourbeleid" },
      { label: "Maattabel", href: "/maattabel" },
    ],
  },
];

/** Image for a /collectie/<slug> link, used by the nav thumbnails. */
export const tileImageBySlug = new Map(
  categoryTiles.map((tile) => [tile.slug, tile.image])
);

/** Slugs that appear in the menu or footer but are not category tiles. */
const extraImages: Record<string, string> = {
  // Dropped from the category index but still in the nav menu, so they keep
  // their old lifestyle shot rather than showing an empty frame.
  wallets: `${UPLOADS}/2026/10/images-2.jpeg`,
  exclusief: `${UPLOADS}/2026/10/WhatsApp-Image-2026-10-06-at-11.51.01-768x1025.jpeg`,
  // Group and merchandising pages borrow a representative cutout.
  nieuw: "/categorieen/hoodies.webp",
  "best-verkocht": "/categorieen/winterjassen.webp",
  "80-sale": "/categorieen/schoenen-heren.webp",
  mannen: "/categorieen/winterjassen.webp",
  dames: "/categorieen/winterjassen-dames.webp",
  accessoires: "/categorieen/horloges.webp",
  "truien-hoodies": "/categorieen/hoodies.webp",
};

export function imageForHref(href: string): string | undefined {
  const slug = href.replace("/collectie/", "").replace("/collectie", "");
  return tileImageBySlug.get(slug) ?? extraImages[slug];
}
