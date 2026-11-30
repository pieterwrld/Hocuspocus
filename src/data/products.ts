export interface Product {
  id: number;
  name: string;
  slug: string;
  image: string;
  gallery: string[];
  regularPrice: number;
  salePrice: number | null;
  categories: string[];
  brand: string;
  inStock: boolean;
  badge?: string;
}

export interface Category {
  name: string;
  slug: string;
  count: number;
  image: string;
}

export interface HeroSlide {
  beforeTitle: string;
  title: string;
  image: string;
  buttonText: string;
  buttonLink: string;
}

export interface DealConfig {
  title: string;
  subtitle: string;
  description: string;
  buyQuantity: number;
  payQuantity: number;
  badge: string;
  startDate: string;
  endDate: string;
}

export const products: Product[] = [
  // WINTERJASSEN
  {
    id: 76403,
    name: "Gucci Down Jacket – High Quality",
    slug: "gucci-down-jacket-high-quality",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/03e00894-2f29-4324-b19b-44c2fdd144de-1024x1024.jpeg",
    gallery: [],
    regularPrice: 280,
    salePrice: 100,
    categories: ["Winterjassen", "-80% SALE", "BEST VERKOCHT"],
    brand: "Gucci",
    inStock: true,
    badge: "-64%",
  },
  {
    id: 77146,
    name: "Loro Piana Jacket Brown",
    slug: "loro-piana-jacket-brown",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-10-at-5.56.42-PM-3.jpeg",
    gallery: [],
    regularPrice: 280,
    salePrice: 220,
    categories: ["Winterjassen", "NIEUW"],
    brand: "Loro Piana",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 70922,
    name: "Parajumpers Fill Long Winter Jas",
    slug: "parajumpers-fill-long-winter-jas",
    image: "https://hoodfash.com/wp-content/uploads/2026/09/5be8e4b7-0724-4b5b-9c21-71be27dd0b9f-683x1024.jpeg",
    gallery: [],
    regularPrice: 150,
    salePrice: 100,
    categories: ["Winterjassen", "-80% SALE"],
    brand: "Parajumpers",
    inStock: true,
    badge: "-33%",
  },

  // SCHOENEN
  {
    id: 78443,
    name: "Dior B30 Sneakers 2026",
    slug: "dior-b30-sneakers-2026",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-22-at-20.25.07-3-768x1024.jpeg",
    gallery: [],
    regularPrice: 180,
    salePrice: 150,
    categories: ["Schoenen - Heren", "NIEUW"],
    brand: "Dior",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 74393,
    name: "Dior B80 Sneakers",
    slug: "dior-b80-sneakers",
    image: "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-Dior-sneaker-unboxing-in-grijstinten-819x1024.png",
    gallery: [],
    regularPrice: 180,
    salePrice: 80,
    categories: ["Schoenen - Heren", "-80% SALE", "BEST VERKOCHT"],
    brand: "Dior",
    inStock: true,
    badge: "-56%",
  },

  // TRUIEN
  {
    id: 75964,
    name: "Dior Trui",
    slug: "dior-trui",
    image: "https://hoodfash.com/wp-content/uploads/2026/10/WhatsApp-Image-2026-10-29-at-14.52.46-4-768x1024.jpeg",
    gallery: [],
    regularPrice: 60,
    salePrice: 50,
    categories: ["Truien", "Truien & Hoodies"],
    brand: "Dior",
    inStock: true,
  },

  // TASSEN
  {
    id: 79672,
    name: "Jacquemus Le Grand Bambino Roze",
    slug: "jacquemus-le-grand-bambino-roze",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/img_6658.jpeg",
    gallery: [],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW", "BEST VERKOCHT"],
    brand: "Jacquemus",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 79673,
    name: "Jacquemus Le Grand Bambino Wit",
    slug: "jacquemus-le-grand-bambino-wit",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/img_6656-724x1024.jpeg",
    gallery: [],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW", "BEST VERKOCHT"],
    brand: "Jacquemus",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 79674,
    name: "Jacquemus Le Grand Bambino Bordo",
    slug: "jacquemus-le-grand-bambino-bordo",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/f66b4b8d-320f-47ae-ad22-ab7d95eb0f9a-1024x1024.png",
    gallery: [],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW", "BEST VERKOCHT"],
    brand: "Jacquemus",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 79536,
    name: "Louis Vuitton Speedy Bandoulière",
    slug: "louis-vuitton-speedy-bandouliere",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/4AE9CBC9-3462-484A-896C-65A75679EF06.jpg",
    gallery: [
      "https://hoodfash.com/wp-content/uploads/2026/11/DA5D759C-91B4-433A-BA2F-205504D2F2E6-300x300.jpg",
      "https://hoodfash.com/wp-content/uploads/2026/11/D1A56021-C73F-4180-8D1B-F2B02DC85471-300x300.jpg",
    ],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW", "BEST VERKOCHT"],
    brand: "Louis Vuitton",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 79658,
    name: "Gucci GG Emblem Bag",
    slug: "gucci-gg-emblem-bag",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/FB7D09C2-88AD-43B4-AF51-4836F808BE18.jpg",
    gallery: [],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW", "BEST VERKOCHT"],
    brand: "Gucci",
    inStock: true,
    badge: "NIEUW",
  },

  // TRAININGSPAKKEN
  {
    id: 63930,
    name: "Alo Trainingspak – Khaki",
    slug: "alo-trainingspak-khaki",
    image: "https://hoodfash.com/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-24-at-12.21.05-2.jpeg",
    gallery: [],
    regularPrice: 100,
    salePrice: 50,
    categories: ["Trainingspakken", "-80% SALE"],
    brand: "Alo",
    inStock: true,
    badge: "-50%",
  },
  {
    id: 70873,
    name: "Under Armour Trainingspak",
    slug: "under-armour-trainingspak",
    image: "https://hoodfash.com/wp-content/uploads/2026/09/d3ba02ad-873a-4a33-b81e-900dee6965f2.jpeg",
    gallery: [],
    regularPrice: 90,
    salePrice: 70,
    categories: ["Trainingspakken"],
    brand: "Under Armour",
    inStock: true,
  },

  // HOODIES
  {
    id: 79529,
    name: "Christian Dior Hoodie – Grey",
    slug: "christian-dior-hoodie-grey",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-27-at-23.28.28-1-1024x936.jpeg",
    gallery: [],
    regularPrice: 80,
    salePrice: 60,
    categories: ["Hoodies", "Truien & Hoodies", "-80% SALE", "NIEUW"],
    brand: "Dior",
    inStock: true,
    badge: "NIEUW",
  },
  {
    id: 79471,
    name: "Christian Dior Hoodie – Black",
    slug: "christian-dior-hoodie-black",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-27-at-23.28.29-1024x936.jpeg",
    gallery: [],
    regularPrice: 80,
    salePrice: 60,
    categories: ["Hoodies", "Truien & Hoodies", "-80% SALE", "NIEUW"],
    brand: "Dior",
    inStock: true,
    badge: "NIEUW",
  },

  // JEANS
  {
    id: 69423,
    name: "Dsquared2 Jeans – Caten Denim",
    slug: "dsquared2-jeans-caten-denim",
    image: "https://hoodfash.com/wp-content/uploads/2026/08/ChatGPT-Image-7-aug-2026-21_15_01-819x1024.png",
    gallery: [],
    regularPrice: 80,
    salePrice: 50,
    categories: ["Jeans", "-80% SALE"],
    brand: "Dsquared2",
    inStock: true,
    badge: "-38%",
  },
  {
    id: 79289,
    name: "Dsquared Jeans – Classic Spots",
    slug: "dsquared-jeans-classic-spots",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-27-at-19.12.05-768x1024.jpeg",
    gallery: [],
    regularPrice: 80,
    salePrice: 50,
    categories: ["Jeans", "-80% SALE", "NIEUW"],
    brand: "Dsquared2",
    inStock: true,
    badge: "NIEUW",
  },

  // PETTEN
  {
    id: 54976,
    name: "Dior Pet – Small Oblique Letters",
    slug: "dior-pet-small-oblique-letters",
    image: "https://hoodfash.com/wp-content/uploads/2026/01/rn-image_picker_lib_temp_e554ddce-92ce-4093-8fc0-e54000202360-1024x1024.jpg",
    gallery: [],
    regularPrice: 70,
    salePrice: 50,
    categories: ["Petten", "Accessoires"],
    brand: "Dior",
    inStock: true,
  },

  // VOETBALSHIRTS
  {
    id: 79700,
    name: "Real Madrid 3th – 2026/2027",
    slug: "real-madrid-3th-2026-2027",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/img_6801-768x1024.jpeg",
    gallery: [
      "https://hoodfash.com/wp-content/uploads/2026/11/img_6797-1536x2048-1-225x300.jpeg",
      "https://hoodfash.com/wp-content/uploads/2026/11/img_6799-1536x2048-1-225x300.jpeg",
    ],
    regularPrice: 35,
    salePrice: 30,
    categories: ["Voetbalshirts", "NIEUW", "BEST VERKOCHT"],
    brand: "Real Madrid",
    inStock: true,
    badge: "NIEUW",
  },

  // EXTRA — Louis Vuitton Pochette Metis
  {
    id: 79564,
    name: "Louis Vuitton Pochette Metis",
    slug: "louis-vuitton-pochette-metis",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/1B3EDA25-8268-4226-AE41-120E021FF639.jpg",
    gallery: [
      "https://hoodfash.com/wp-content/uploads/2026/11/710CE3EC-4C06-430E-A22F-53DDC6FC14AC-300x300.jpg",
      "https://hoodfash.com/wp-content/uploads/2026/11/93AC8E9F-219A-457D-BF99-5B00E09AEA06-300x300.jpg",
    ],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW"],
    brand: "Louis Vuitton",
    inStock: true,
    badge: "NIEUW",
  },

  // EXTRA — Louis Vuitton Alma BB
  {
    id: 79575,
    name: "Louis Vuitton Alma BB Damier",
    slug: "louis-vuitton-alma-bb-damier",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/ba8ec336-596d-4a41-abf5-4699a0d5327b-1024x1024.png",
    gallery: [
      "https://hoodfash.com/wp-content/uploads/2026/11/louis-vuitton-alma-bb-N40606_PM2_Front-view-300x300.avif",
      "https://hoodfash.com/wp-content/uploads/2026/11/louis-vuitton-alma-bb-N40606_PM1_Side-view-300x300.avif",
    ],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "BEST VERKOCHT"],
    brand: "Louis Vuitton",
    inStock: true,
  },

  // EXTRA — Coach Pillow Madison
  {
    id: 79445,
    name: "Coach Pillow Madison Zwart",
    slug: "coach-pillow-madison-zwart",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/23075773-5472-423A-BAFA-A1FB17047AC3.jpg",
    gallery: [
      "https://hoodfash.com/wp-content/uploads/2026/11/65C95E42-30DB-456D-BBB2-FB04E875988D-300x300.jpg",
      "https://hoodfash.com/wp-content/uploads/2026/11/CBD7A6A6-4E7E-4C17-9497-D826306C6C13-300x300.jpg",
    ],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "NIEUW"],
    brand: "Coach",
    inStock: true,
    badge: "NIEUW",
  },

  // EXTRA — Coach Tabby Creme
  {
    id: 79492,
    name: "Coach Tabby Creme",
    slug: "coach-tabby-creme",
    image: "https://hoodfash.com/wp-content/uploads/2026/11/img_6644.jpeg",
    gallery: [
      "https://hoodfash.com/wp-content/uploads/2026/11/img_6649-217x300.jpeg",
      "https://hoodfash.com/wp-content/uploads/2026/11/img_6648-217x300.jpeg",
    ],
    regularPrice: 100,
    salePrice: 80,
    categories: ["Dames Tassen", "DAMES", "BEST VERKOCHT"],
    brand: "Coach",
    inStock: true,
  },
];

export const categories: Category[] = [
  {
    name: "NIEUW",
    slug: "nieuw",
    count: 358,
    image: "https://hoodfash.com/wp-content/uploads/2026/11/img_6658.jpeg",
  },
  {
    name: "BEST VERKOCHT",
    slug: "best-verkocht",
    count: 337,
    image: "https://hoodfash.com/wp-content/uploads/2026/11/03e00894-2f29-4324-b19b-44c2fdd144de-1024x1024.jpeg",
  },
  {
    name: "-80% SALE",
    slug: "80-sale",
    count: 329,
    image: "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-Dior-sneaker-unboxing-in-grijstinten-819x1024.png",
  },
  {
    name: "WINTERJASSEN",
    slug: "winterjassen",
    count: 46,
    image: "https://hoodfash.com/wp-content/uploads/2026/04/BODYWARMERS-1-scaled-1.jpg",
  },
  {
    name: "SCHOENEN",
    slug: "schoenen-heren",
    count: 74,
    image: "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-Dior-sneakers-met-verpakking-1-600x800.png",
  },
  {
    name: "TRUIEN & HOODIES",
    slug: "truien-hoodies",
    count: 71,
    image: "https://hoodfash.com/wp-content/uploads/2026/10/dc37519e-607a-41ec-a7a5-c8d617849e34-600x800.jpeg",
  },
  {
    name: "TRAININGSPAKKEN",
    slug: "trainingspakken",
    count: 31,
    image: "https://hoodfash.com/wp-content/uploads/2026/05/WhatsApp-Image-2026-05-24-at-12.21.05-2.jpeg",
  },
  {
    name: "DAMES TASSEN",
    slug: "dames-tassen",
    count: 42,
    image: "https://hoodfash.com/wp-content/uploads/2026/11/img_6656-724x1024.jpeg",
  },
  {
    name: "JEANS",
    slug: "jeans",
    count: 16,
    image: "https://hoodfash.com/wp-content/uploads/2026/08/ChatGPT-Image-7-aug-2026-21_15_01-819x1024.png",
  },
  {
    name: "PETTEN",
    slug: "petten",
    count: 9,
    image: "https://hoodfash.com/wp-content/uploads/2026/01/rn-image_picker_lib_temp_e554ddce-92ce-4093-8fc0-e54000202360-1024x1024.jpg",
  },
];

export const heroSlides: HeroSlide[] = [
  {
    beforeTitle: "DECEMBER DEAL",
    title: "4 HALEN\n3 BETALEN",
    image: "https://hoodfash.com/wp-content/uploads/2026/04/ChatGPT-Image-15-apr-2026-00_03_52.webp",
    buttonText: "SHOP NU",
    buttonLink: "/collectie",
  },
  {
    beforeTitle: "HOOD FASH — Nr.1 in kwaliteit",
    title: "De nieuwste\ncollecties",
    image: "https://hoodfash.com/wp-content/uploads/2026/09/2aecf0cb-a710-4398-b958-1886c109dee6-600x800.jpeg",
    buttonText: "ONTDEK",
    buttonLink: "/collectie/nieuw",
  },
  {
    beforeTitle: "NR.1 IN KWALITEIT",
    title: "De beste kleding,\nscherpste prijzen.",
    image: "https://hoodfash.com/wp-content/uploads/2026/07/WhatsApp-Image-2026-07-07-at-13.20.15-768x1024.jpeg",
    buttonText: "BEKIJK ALLES",
    buttonLink: "/collectie",
  },
];

export const bannerImages = [
  "https://hoodfash.com/wp-content/uploads/2026/04/ChatGPT-Image-15-apr-2026-00_03_52.webp",
  "https://hoodfash.com/wp-content/uploads/2026/10/dc37519e-607a-41ec-a7a5-c8d617849e34-600x800.jpeg",
  "https://hoodfash.com/wp-content/uploads/2026/07/WhatsApp-Image-2026-07-07-at-13.20.15-768x1024.jpeg",
  "https://hoodfash.com/wp-content/uploads/2026/09/2aecf0cb-a710-4398-b958-1886c109dee6-600x800.jpeg",
  "https://hoodfash.com/wp-content/uploads/2026/09/ChatGPT-Image-16-sep-2026-10_42_10-600x800.png",
  "https://hoodfash.com/wp-content/uploads/2026/10/Luxe-Dior-sneakers-met-verpakking-1-600x800.png",
  "https://hoodfash.com/wp-content/uploads/2026/04/BODYWARMERS-1-scaled-1.jpg",
];

export const dealConfig: DealConfig = {
  title: "4 HALEN, 3 BETALEN",
  subtitle: "December Deal",
  description:
    "Koop 4 artikelen en betaal er maar 3. Het goedkoopste artikel is gratis. Geldig op de hele collectie.",
  buyQuantity: 4,
  payQuantity: 3,
  badge: "4=3",
  startDate: "2026-12-01T00:00:00+01:00",
  endDate: "2026-12-31T23:59:59+01:00",
};

export function getProductsByCategory(slug: string): Product[] {
  return products.filter((p) =>
    p.categories.some((c) => c.toLowerCase().replace(/\s+/g, "-") === slug)
  );
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.categories.includes("BEST VERKOCHT")).slice(0, 8);
}

export function getNewProducts(): Product[] {
  return products.filter((p) => p.categories.includes("NIEUW")).slice(0, 8);
}

export function getSaleProducts(): Product[] {
  return products.filter((p) => p.salePrice !== null).slice(0, 8);
}

export function getDiscountPercentage(product: Product): number | null {
  if (!product.salePrice || product.regularPrice <= 0) return null;
  return Math.round(
    ((product.regularPrice - product.salePrice) / product.regularPrice) * 100
  );
}
