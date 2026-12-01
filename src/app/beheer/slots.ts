import { heroSlides, heroUsps, siteConfig } from "@/data/site";

/**
 * The panel edits copy and imagery by stable slot id. The storefront reads the
 * same ids through `text()` and `image()` in src/lib/content.ts, so an empty
 * value here simply means "keep whatever the code ships with".
 */

export interface TextSlot {
  id: string;
  label: string;
  fallback: string;
  multiline?: boolean;
}

export interface TextGroup {
  id: string;
  title: string;
  description?: string;
  slots: TextSlot[];
}

export interface ImageSlot {
  id: string;
  label: string;
  fallback: string;
  hint?: string;
}

export interface ImageGroup {
  id: string;
  title: string;
  description?: string;
  slots: ImageSlot[];
}

const heroTextGroups: TextGroup[] = heroSlides.map((slide, i) => ({
  id: `hero-${i}`,
  title: `Hero, slide ${i + 1}`,
  description: "De bovenste banner. De twee regels vormen samen de kop.",
  slots: [
    {
      id: `home.hero.${i}.eyebrow`,
      label: "Bovenschrift",
      fallback: slide.eyebrow,
    },
    {
      id: `home.hero.${i}.line1`,
      label: "Kop, regel 1",
      fallback: slide.lines[0] ?? "",
    },
    {
      id: `home.hero.${i}.line2`,
      label: "Kop, regel 2",
      fallback: slide.lines[1] ?? "",
    },
    {
      id: `home.hero.${i}.lead`,
      label: "Tussenzin",
      fallback: slide.lead ?? "",
      multiline: true,
    },
  ],
}));

const uspGroup: TextGroup = {
  id: "usps",
  title: "Lopende balk met voordelen",
  description: "De strook die onder de hero voorbij schuift.",
  slots: heroUsps.map((usp, i) => ({
    id: `usp.${i}`,
    label: `Voordeel ${i + 1}`,
    fallback: usp.label,
  })),
};

const sectionGroup: TextGroup = {
  id: "secties",
  title: "Koppen op de homepage",
  description: "Het bovenschrift, de kop en de tussenzin per blok.",
  slots: [
    { id: "home.shop.eyebrow", label: "Shop alles, bovenschrift", fallback: "De collectie" },
    { id: "home.shop.title", label: "Shop alles, kop", fallback: "Shop alles" },
    {
      id: "home.shop.intro",
      label: "Shop alles, tussenzin",
      fallback: "Filter op merk, maat en prijs.",
      multiline: true,
    },
    { id: "home.categories.eyebrow", label: "Categorieën, bovenschrift", fallback: "Categorieën" },
    { id: "home.categories.title", label: "Categorieën, kop", fallback: "Shop per categorie" },
    { id: "home.deal.eyebrow", label: "4=3 blok, bovenschrift", fallback: "December deal" },
    { id: "home.deal.title", label: "4=3 blok, kop", fallback: "Vier halen, drie betalen" },
    {
      id: "home.deal.intro",
      label: "4=3 blok, uitleg",
      fallback:
        "Leg vier artikelen in je mandje en het goedkoopste gaat er automatisch gratis af. Geen kortingscode nodig, geldig op de hele collectie.",
      multiline: true,
    },
    { id: "home.brands.eyebrow", label: "Merken, bovenschrift", fallback: "Merken" },
    { id: "home.brands.title", label: "Merken, kop", fallback: "Shop op merk" },
    { id: "home.reviews.title", label: "Reviews, kop", fallback: "Wat klanten zeggen" },
    {
      id: "home.reviews.intro",
      label: "Reviews, tussenzin",
      fallback: "Ervaringen van mensen die eerder bij ons bestelden.",
      multiline: true,
    },
    { id: "home.story.eyebrow", label: "Ons verhaal, bovenschrift", fallback: "The story of Hoodfash" },
    { id: "home.story.title", label: "Ons verhaal, kop", fallback: "Fashion met karakter" },
    {
      id: "home.story.body",
      label: "Ons verhaal, tekst",
      fallback:
        "HoodFash is gemaakt voor mensen die op willen vallen met stijl, luxe en een sterke uitstraling. Kleding die direct laat zien wie je bent.",
      multiline: true,
    },
  ],
};

const whatsappGroup: TextGroup = {
  id: "whatsapp",
  title: "WhatsApp blok in de footer",
  slots: [
    { id: "whatsapp.eyebrow", label: "Bovenschrift", fallback: "Exclusief voor leden" },
    { id: "whatsapp.title", label: "Kop", fallback: "Blijf als eerste op de hoogte" },
    {
      id: "whatsapp.body",
      label: "Tekst",
      fallback:
        "Ontvang exclusieve kortingen en updates over nieuwe collecties direct in je WhatsApp.",
      multiline: true,
    },
    {
      id: "whatsapp.highlight",
      label: "Uitgelichte regel",
      fallback: "Meld je aan en pak 10% korting op je volgende aankoop.",
      multiline: true,
    },
    { id: "whatsapp.cta", label: "Knoptekst", fallback: "Join de WhatsApp groep" },
  ],
};

const footerGroup: TextGroup = {
  id: "footer",
  title: "Footer",
  slots: [
    { id: "footer.tagline", label: "Ondertitel bij het logo", fallback: siteConfig.tagline },
  ],
};

export const TEXT_GROUPS: TextGroup[] = [
  ...heroTextGroups,
  uspGroup,
  sectionGroup,
  whatsappGroup,
  footerGroup,
];

export const ALL_TEXT_SLOTS: TextSlot[] = TEXT_GROUPS.flatMap((g) => g.slots);

const heroImageGroup: ImageGroup = {
  id: "hero-beelden",
  title: "Hero beelden",
  description:
    "Per slide een breed beeld voor desktop en optioneel een staand beeld voor mobiel.",
  slots: heroSlides.flatMap((slide, i) => {
    const slots: ImageSlot[] = [
      {
        id: `home.hero.${i}.image`,
        label: `Slide ${i + 1}, desktop`,
        fallback: slide.image,
        hint: "Liggend, minimaal 2000px breed.",
      },
    ];
    if (slide.imageMobile) {
      slots.push({
        id: `home.hero.${i}.imageMobile`,
        label: `Slide ${i + 1}, mobiel`,
        fallback: slide.imageMobile,
        hint: "Staand, minimaal 1000px breed.",
      });
    }
    return slots;
  }),
};

const bannerImageGroup: ImageGroup = {
  id: "banners",
  title: "Banners en verhaalblokken",
  slots: [
    {
      id: "home.banner.bestsellers",
      label: "Banner, bestsellers",
      fallback:
        "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-modewinkel-met-designermerken.jpg",
    },
    {
      id: "home.banner.schoenen",
      label: "Banner, schoenen",
      fallback:
        "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-Dior-sneakers-met-verpakking-1-600x800.png",
    },
    {
      id: "home.story.image",
      label: "Ons verhaal",
      fallback:
        "https://hoodfash.com/wp-content/uploads/2026/07/WhatsApp-Image-2026-07-07-at-13.20.15-768x1024.jpeg",
    },
    {
      id: "quality.image.1",
      label: "Kwaliteitsblok, foto links",
      fallback:
        "https://hoodfash.com/wp-content/uploads/2026/09/2aecf0cb-a710-4398-b958-1886c109dee6.jpeg",
    },
    {
      id: "quality.image.2",
      label: "Kwaliteitsblok, foto rechts",
      fallback:
        "https://hoodfash.com/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-24-at-12.21.06-600x800.jpeg",
    },
  ],
};

export const IMAGE_GROUPS: ImageGroup[] = [heroImageGroup, bannerImageGroup];

export const ALL_IMAGE_SLOTS: ImageSlot[] = IMAGE_GROUPS.flatMap((g) => g.slots);
