export interface NavChild {
  label: string;
  href: string;
  children?: NavChild[];
}

export interface NavItem {
  label: string;
  href: string;
  /** Shown under the label in the mobile drawer. */
  subtitle?: string;
  highlight?: boolean;
  children?: NavChild[];
}

export const siteConfig = {
  name: "HOODFASH",
  tagline: "Premium Designer Kleding",
  logo: "https://hoodfash.com/wp-content/uploads/2026/08/Header-Logo-18.png",
  logoFooter: "https://hoodfash.com/wp-content/uploads/2026/04/Merkkleding-Logo-16.png",
  paymentIcons:
    "https://hoodfash.com/wp-content/uploads/2026/04/Payment_icons__2_-removebg-preview.png",
  idealMark: "https://hoodfash.com/wp-content/uploads/2026/04/download-5.svg",
  postnlMark: "https://hoodfash.com/wp-content/uploads/2026/11/postnl.png",
  whatsappNumber: "+31 6 44 99 94 98",
  whatsappUrl: "https://wa.me/31644999498",
  whatsappChannel: "https://whatsapp.com/channel/0029VbCftFvG8l5K9ZKtpW0G",
  instagram: "https://www.instagram.com/hoodfashpuntkom/",
  tiktok: "https://www.tiktok.com/@hoodfash.com",
  snapchat: "https://www.snapchat.com/@realfashion70",
  trustpilotUrl: "https://nl.trustpilot.com/review/hoodfash.com",
  trustpilotLogo:
    "https://hoodfash.com/wp-content/mu-plugins/hoodfash-trustpilot/img/trustpilot-logo-black.svg",
  trustpilotScore: 4.8,
  trustpilotReviews: 258,
  happyCustomers: "1150+",
};

export const navigation: NavItem[] = [
  { label: "Nieuw", href: "/collectie/nieuw", subtitle: "De laatste binnenkomers" },
  {
    label: "Mannen",
    href: "/collectie/mannen",
    subtitle: "Jassen, schoenen, trainingspakken",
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
    subtitle: "Jassen, tassen, sieraden",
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
    subtitle: "Petten, brillen, horloges",
    children: [
      { label: "Petten", href: "/collectie/petten" },
      { label: "Brillen", href: "/collectie/zonnebrillen" },
      { label: "Heren Tassen", href: "/collectie/heren-tassen" },
      { label: "Horloges", href: "/collectie/horloges" },
      { label: "Riemen", href: "/collectie/riemen" },
      { label: "Wallets", href: "/collectie/wallets" },
      { label: "Parfums", href: "/collectie/parfums" },
      { label: "Mutsen", href: "/collectie/mutsen" },
      { label: "Exclusief", href: "/collectie/exclusief" },
    ],
  },
  { label: "Kids", href: "/collectie/kids", subtitle: "Voor de kleine garderobe" },
  {
    label: "-80% Sale",
    href: "/collectie/80-sale",
    subtitle: "Tot 80% korting",
    highlight: true,
  },
];

export interface HeroSlideV2 {
  eyebrow: string;
  /** Each entry is rendered as its own masked line that rises into view. */
  lines: string[];
  lead?: string;
  image: string;
  imageMobile?: string;
  countdown?: boolean;
  actions: { label: string; href: string; variant: "navy" | "light" }[];
}

export const heroSlides: HeroSlideV2[] = [
  {
    eyebrow: "December deal",
    lines: ["4 Halen", "3 Betalen"],
    lead: "Op de hele collectie. Het goedkoopste artikel gaat er automatisch gratis af.",
    image: "https://hoodfash.com/wp-content/uploads/2026/10/Moody-Canal-Walk-at-Dusk.png",
    imageMobile:
      "https://hoodfash.com/wp-content/uploads/2026/10/e1f93269-c95c-4e3a-b2c9-d87e4e64884c.png",
    countdown: true,
    actions: [
      { label: "Shop de collectie", href: "/collectie", variant: "light" },
      { label: "Shop winterjassen", href: "/collectie/winterjassen", variant: "navy" },
    ],
  },
  {
    eyebrow: "Hoodfash, Nr.1 in kwaliteit",
    lines: ["De nieuwste", "collecties"],
    lead: "Elke week nieuwe binnenkomers van de merken waar het om draait.",
    image:
      "https://hoodfash.com/wp-content/uploads/2026/10/644f3d71-79ef-4ff3-801f-dd5cd2d3dc39.png",
    imageMobile:
      "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-modewinkel-met-designermerken.jpg",
    actions: [
      { label: "Shop nieuwe collectie", href: "/collectie/nieuw", variant: "light" },
      { label: "Bekijk alles", href: "/collectie", variant: "navy" },
    ],
  },
  {
    eyebrow: "Nr.1 in kwaliteit",
    lines: ["De beste kleding,", "scherpste prijzen"],
    lead: "Premium designer kleding, binnen twee werkdagen bij je thuis.",
    image:
      "https://hoodfash.com/wp-content/uploads/2026/05/8D1E40B5-A7FC-4193-A5BC-C6AB012ECE18.png",
    actions: [
      { label: "Shop sale", href: "/collectie/80-sale", variant: "light" },
      { label: "Shop bestsellers", href: "/collectie/best-verkocht", variant: "navy" },
    ],
  },
];

export interface CategoryTile {
  label: string;
  slug: string;
  image: string;
}

const UPLOADS = "https://hoodfash.com/wp-content/uploads";

/** The "Shop per categorie" carousel, in the order the live shop shows it. */
export const categoryTiles: CategoryTile[] = [
  { label: "Winterjassen", slug: "winterjassen", image: `${UPLOADS}/2026/10/dc37519e-607a-41ec-a7a5-c8d617849e34-5.jpeg` },
  { label: "Schoenen", slug: "schoenen-heren", image: `${UPLOADS}/2026/04/SCHOENEN-%E2%80%93-HEREN.jpeg` },
  { label: "Trainingspakken", slug: "trainingspakken", image: `${UPLOADS}/2026/05/WhatsApp-Image-2026-05-24-at-12.21.06-600x800.jpeg` },
  { label: "High End Shirts", slug: "high-end-shirts", image: `${UPLOADS}/2026/10/WhatsApp-Image-2026-10-06-at-11.56.19.jpeg` },
  { label: "Hoodies", slug: "hoodies", image: `${UPLOADS}/2026/09/2aecf0cb-a710-4398-b958-1886c109dee6.jpeg` },
  { label: "Truien", slug: "truien", image: `${UPLOADS}/2026/10/TRUIEN.jpeg` },
  { label: "T-shirts", slug: "t-shirts", image: `${UPLOADS}/2026/04/T-SHIRTS.jpg` },
  { label: "Tussenjassen", slug: "tussenjassen", image: `${UPLOADS}/2026/10/1000325041.jpg` },
  { label: "Jeans", slug: "jeans", image: `${UPLOADS}/2026/04/jacob-cohen-s3746uql04-jeans.webp` },
  { label: "Bodywarmers", slug: "bodywarmers", image: `${UPLOADS}/2026/10/f8217b77-91a2-4197-9aba-c9dd1d37efc0-4.jpeg` },
  { label: "Zomerjassen", slug: "zomerjassen", image: `${UPLOADS}/2026/10/Donkergrijze-jas-in-studioportret.png` },
  { label: "Slippers & Sandalen", slug: "slippers-sandalen", image: `${UPLOADS}/2026/05/ChatGPT-Image-26-jun-2026-14_37_22-600x800.png` },
  { label: "Winterjassen Dames", slug: "winterjassen-dames", image: `${UPLOADS}/2026/10/9813ec3f-db0c-4638-9cf4-c416e186478d-600x800.png` },
  { label: "Schoenen Dames", slug: "schoenen-dames", image: `${UPLOADS}/2025/12/rn-image_picker_lib_temp_19cfb847-0268-44cd-a2ae-d9bf65582a4a-768x1024.jpg` },
  { label: "Tassen Dames", slug: "dames-tassen", image: `${UPLOADS}/2026/07/WhatsApp-Image-2026-07-07-at-15.46.17-3-600x800.jpeg` },
  { label: "Heren Tassen", slug: "heren-tassen", image: `${UPLOADS}/2026/07/WhatsApp-Image-2026-07-07-at-15.46.16-3-600x800.jpeg` },
  { label: "Sieraden", slug: "sieraden", image: `${UPLOADS}/2026/03/WhatsAppImage2026-02-17at15.11.22_1-600x800.jpg` },
  { label: "Petten", slug: "petten", image: `${UPLOADS}/2026/03/ChatGPT-Image-15-sep-2026-18_06_20-600x800.png` },
  { label: "Brillen", slug: "zonnebrillen", image: `${UPLOADS}/2026/03/WhatsApp-Image-2026-05-13-at-21.43.07-11-768x1024.jpeg` },
  { label: "Horloges", slug: "horloges", image: `${UPLOADS}/2026/10/images.jpeg` },
  { label: "Riemen", slug: "riemen", image: `${UPLOADS}/2026/10/images-1.jpeg` },
  { label: "Wallets", slug: "wallets", image: `${UPLOADS}/2026/10/images-2.jpeg` },
  { label: "Mutsen", slug: "mutsen", image: `${UPLOADS}/2026/10/images-3.jpeg` },
  { label: "Parfums", slug: "parfums", image: `${UPLOADS}/2025/12/CC2AFC7E-1A30-435A-B06D-2AA7743199AB-2-600x800.jpg` },
  { label: "Exclusief", slug: "exclusief", image: `${UPLOADS}/2026/10/WhatsApp-Image-2026-10-06-at-11.51.01-768x1025.jpeg` },
  { label: "Kids", slug: "kids", image: `${UPLOADS}/2026/05/WhatsApp-Image-2026-05-14-at-16.13.44-3-768x1024.jpeg` },
  { label: "WK 2026", slug: "wk-2026", image: `${UPLOADS}/2026/05/wkbosna1-600x800.jpeg` },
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
  { icon: "bolt", label: "Tot 80% korting op de sale" },
  { icon: "return", label: "14 dagen retourrecht" },
  { icon: "chat", label: "24/7 WhatsApp support" },
];

export const footerUsps = [
  { icon: "truck" as const, title: "Snelle verzending", text: "Voor 17:00 besteld, binnen 1/2 dagen in huis" },
  { icon: "shield" as const, title: "Veilig betalen", text: "Betaal veilig met iDEAL" },
  { icon: "return" as const, title: "14 dagen garantie", text: "Niet goed? Binnen 14 dagen retouren!" },
  { icon: "chat" as const, title: "24/7 support", text: "24/7 WhatsApp support" },
];

export const announcements = [
  "4 Halen = 3 Betalen op de hele collectie",
  "Tot 80% korting op de sale",
  "Gratis verzending vanaf € 100",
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
    date: "oktober 2026",
    body: "Parajumper donsjas besteld top kwaliteit!!! Heel veel spullen diversen topmerken super snel geleverd. Je wordt op de hoogte gehouden via WhatsApp en e-mail met trackingcode. Zeer goede service.",
  },
  {
    author: "Remy J.",
    date: "oktober 2026",
    body: "Beste shop om goedkoop je designer spullen aan te schaffen. Heb al meerdere keren schoenen, petjes en jassen besteld en dit zijn zeker aanraders! Top kwaliteit, 1/2 dagen verzending en eerlijke prijzen.",
  },
  {
    author: "Vince B.",
    date: "augustus 2026",
    body: "Prijs-kwaliteitverhouding super goed. Zijn snel met opsturen, goed verpakt en goede communicatie over de levering. De moeite waard om te bestellen, na een paar keer besteld te hebben blijft het goed!",
  },
  {
    author: "Oosterwolde O.",
    date: "augustus 2026",
    body: "Dit moet ik even met jullie delen: ik heb een tas besteld en de manier hoe mijn bestelling is gegaan is echt top. Ik geef hier een 10 op 10 voor. Gaan jullie zo door en mensen: gewoon bestellen.",
  },
  {
    author: "P. H.",
    date: "juni 2026",
    body: "In eerste instantie wat terughoudend om te bestellen, maar goh wat een mooie kwaliteit spullen heeft deze webwinkel. Ook de wijze waarop je op de hoogte wordt gehouden van je bestelling en verzending is top.",
  },
  {
    author: "Patrick",
    date: "juni 2026",
    body: "Top kwaliteit kleding! Niks op aan te merken. Eerste keer hier besteld, en zeker voor herhaling vatbaar. Levering was ook snel en je wordt goed op de hoogte gehouden via mail, sms en WhatsApp.",
  },
  {
    author: "Marco",
    date: "mei 2026",
    body: "Mooie nette kleding, goede kwaliteit, goed verpakt. Ben zo tevreden dat ik nog een bestelling heb geplaatst. En ook nog eens snel geleverd. Zeer betrouwbaar.",
  },
  {
    author: "Eddie",
    date: "mei 2026",
    body: "Hoodfash is een top site. Snelle verzending en goede communicatie. Zeer aan te raden voor betaalbare kleding, schoenen en zonnebrillen.",
  },
];

export const featuredReviews: Review[] = [
  {
    author: "Brian N.",
    title: "T-shirts waaauw",
    body: "Beste site om goedkoop designer shirtjes te halen. Beste kwaliteit en snelle levering.",
    date: "november 2026",
    verified: true,
  },
  {
    author: "Anna H.",
    title: "Geen dropshipping",
    body: "Hoodfash levert in max 2 dagen. Heb net mijn 9de bestelling ontvangen, weer binnen 2 dagen geleverd. Retouren gaat ook altijd heel soepel hier.",
    date: "november 2026",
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
    date: "oktober 2026",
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
      { label: "Verzendbeleid", href: "/verzendbeleid" },
      { label: "Retour- en omruilbeleid", href: "/retourbeleid" },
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
  nieuw: `${UPLOADS}/2026/11/img_6658.jpeg`,
  "best-verkocht": `${UPLOADS}/2026/11/03e00894-2f29-4324-b19b-44c2fdd144de-1024x1024.jpeg`,
  "80-sale": `${UPLOADS}/2026/10/Luxe-Dior-sneaker-unboxing-in-grijstinten-819x1024.png`,
  mannen: `${UPLOADS}/2026/10/dc37519e-607a-41ec-a7a5-c8d617849e34-5.jpeg`,
  dames: `${UPLOADS}/2026/10/9813ec3f-db0c-4638-9cf4-c416e186478d-600x800.png`,
  accessoires: `${UPLOADS}/2026/10/images.jpeg`,
  voetbalshirts: `${UPLOADS}/2026/05/wkbosna1-600x800.jpeg`,
  "truien-hoodies": `${UPLOADS}/2026/10/TRUIEN.jpeg`,
  kids: `${UPLOADS}/2026/05/WhatsApp-Image-2026-05-14-at-16.13.44-3-768x1024.jpeg`,
};

export function imageForHref(href: string): string | undefined {
  const slug = href.replace("/collectie/", "").replace("/collectie", "");
  return tileImageBySlug.get(slug) ?? extraImages[slug];
}
