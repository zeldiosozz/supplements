const source = "";

export type Product = {
  brand: string;
  name: string;
  image: string;
  price: string;
  oldPrice?: string;
  discount?: string;
  href: string;
  variable?: boolean;
};

export type FeaturedProductShelves = {
  bundles: Product[];
  bestSellers: Product[];
  newArrivals: Product[];
};

export const bundles: Product[] = [
  {
    brand: "Nutriville",
    name: "Nutriville Omega 3 + WatchMe Whey Protein 1 KG bundle",
    image: "nutriville-bundle-nov2026-5-300x300.webp",
    price: "2,156.25 EGP",
    oldPrice: "2,875 EGP",
    href: `${source}/product/nutriville-omega-3-watchme-whey-protein-1-kg-bundle/`,
    variable: true,
  },
  {
    brand: "Waterkind",
    name: "Waterkind Buy 4 Get 1 Free bundle",
    image: "waterkind-bundle-nov2026-2-300x300.webp",
    price: "155.20 EGP",
    oldPrice: "194 EGP",
    discount: "-20%",
    href: `${source}/product/waterkind-buy-4-get-1-free-bundle/`,
  },
  {
    brand: "Waterkind",
    name: "Waterkind Electrolytes Trio bundle: Electrolytes + Strawberry Lime + Cola",
    image: "waterkind-bundle-nov2026-1-300x300.webp",
    price: "116.10 EGP",
    oldPrice: "129 EGP",
    discount: "-10%",
    href: `${source}/product/waterkind-electrolytes-trio-bundle-electrolytes-strawberry-lime-cola/`,
  },
];

export const bestSellers: Product[] = [
  {
    brand: "Limitless Alpha",
    name: "Limitless Alpha Creatine Monohydrate Micronized Powder",
    image: "Limitless-Alpha-Creatine-Monohydrate-Micronized-90Serv-300x300.webp",
    price: "572.70 EGP",
    oldPrice: "690 EGP",
    discount: "-17%",
    href: `${source}/product/limitless-alpha-creatine-monohydrate-micronized-powder/`,
    variable: true,
  },
  {
    brand: "Optimum Nutrition",
    name: "Optimum Nutrition Gold Standard 100% Whey",
    image: "gsw-5lbs-choco-2-300x300.webp",
    price: "2,300 EGP",
    oldPrice: "2,500 EGP",
    discount: "-10%",
    href: `${source}/product/optimum-nutrition-gold-standard-100-whey/`,
    variable: true,
  },
  {
    brand: "Optimum Nutrition",
    name: "Optimum Nutrition Micronized Creatine Powder",
    image: "Optimum-Nutrition-Micronized-Creatine-Powder-300-g-1-300x300.webp",
    price: "1,995 EGP",
    oldPrice: "2,100 EGP",
    discount: "-5%",
    href: `${source}/product/optimum-nutrition-micronized-creatine-powder/`,
    variable: true,
  },
  {
    brand: "Limitless Alpha",
    name: "Limitless Alpha Whey Protein Concentrate",
    image: "Limitless-Alpha-Whey-Protein-Concentrate-1.8-kg-vanilla-300x300.webp",
    price: "1,800 EGP to 3,300 EGP",
    discount: "-10%",
    href: `${source}/product/limitless-alpha-whey-protein-concentrate/`,
    variable: true,
  },
  {
    brand: "Optimum Nutrition",
    name: "Optimum Nutrition Gold Standard 100% Isolate Whey",
    image: "isolate-choc-300x300.webp",
    price: "3,000 EGP to 7,000 EGP",
    discount: "-5%",
    href: `${source}/product/optimum-nutrition-gold-standard-100-isolate-whey/`,
    variable: true,
  },
  {
    brand: "Limitless Naturals",
    name: "Limitless Hydrate Electrolyte Solution for Hair, Skin & Nails – Glow – 6 Pack Sticks",
    image: "Limitless-Hydrate-glow-300x300.webp",
    price: "140.25 EGP",
    oldPrice: "165 EGP",
    discount: "-15%",
    href: `${source}/product/limitless-hydrate-glow-6-stick-pack/`,
  },
  {
    brand: "Limitless Naturals",
    name: "Limitless Hydrate Electrolyte Solution – Original – 6 Sticks Pack",
    image: "Limitless-Hydrate-Electrc-300x300.webp",
    price: "145.35 EGP",
    oldPrice: "171 EGP",
    discount: "-15%",
    href: `${source}/product/limitless-hydrate-original-6-stick-pack/`,
  },
  {
    brand: "Optimum Nutrition",
    name: "Optimum Nutrition Serious Mass",
    image: "serious-mass-choco-300x300.webp",
    price: "3,500 EGP to 6,000 EGP",
    href: `${source}/product/optimum-nutrition-serious-mass/`,
    variable: true,
  },
  {
    brand: "DY",
    name: "DY Nutrition Monohydrate Creatine 60 Servings",
    image: "DY-Creatine-300x300.webp",
    price: "1,400 EGP",
    href: `${source}/product/dy-nutrition-monohydrate-creatine/`,
  },
  {
    brand: "Limitless Naturals",
    name: "Limitless Omega-3 Fish Oil 2000 mg (30 Softgels / 60 + 15 Free)",
    image: "Omega-300x300.webp",
    price: "230.25 EGP",
    oldPrice: "250 EGP",
    discount: "-8%",
    href: `${source}/product/limitless-omega-3-fish-oil/`,
    variable: true,
  },
];

export const newArrivals: Product[] = [
  {
    brand: "Dozova",
    name: "Dozova Woman Max Multivitamin for Women (30 / 60 Tablets)",
    image: "dozova-woman-max-30-tablets-front-300x300.webp",
    price: "260 EGP to 449 EGP",
    href: `${source}/product/dozova-woman-max/`,
    variable: true,
  },
  {
    brand: "NeoCell",
    name: "NeoCell Liquid Collagen Peptides, Pomegranate (473 ml)",
    image: "neocell-liquid-collagen-pomegranate-380x380.webp",
    price: "3,300 EGP",
    href: `${source}/product/neocell-liquid-collagen-pomegranate/`,
  },
  {
    brand: "Ghost",
    name: "Ghost Legend Pre-Workout (30 Servings)",
    image: "1805-ghost-legend-pre-workout-300x300.webp",
    price: "3,450 EGP",
    href: `${source}/product/ghost-legend-pre-workout/`,
    variable: true,
  },
  {
    brand: "Ghost",
    name: "Ghost Clear Whey Protein Isolate (20 Servings)",
    image: "1802-ghost-clear-whey-protein-isolate-300x300.webp",
    price: "4,375 EGP",
    href: `${source}/product/ghost-clear-whey-protein-isolate/`,
    variable: true,
  },
  {
    brand: "Ghost",
    name: "Ghost Whey Protein (about 1 kg, 26 Servings)",
    image: "1800-ghost-whey-protein-300x300.webp",
    price: "4,150 EGP",
    href: `${source}/product/ghost-whey-protein/`,
    variable: true,
  },
  {
    brand: "Rule1",
    name: "Rule 1 R1 Whey Blend Protein",
    image: "1792-rule-1-r1-whey-blend-protein-300x300.webp",
    price: "3,450 EGP to 6,650 EGP",
    href: `${source}/product/rule-1-r1-whey-blend-protein/`,
    variable: true,
  },
  {
    brand: "Rule1",
    name: "Rule 1 Men’s Multi Active Lifestyle Multivitamin",
    image: "1780-rule-1-mens-multi-active-lifestyle-300x300.webp",
    price: "1,650 EGP to 3,100 EGP",
    href: `${source}/product/rule-1-mens-multi-active-lifestyle/`,
    variable: true,
  },
  {
    brand: "NaturesPlus",
    name: "NaturesPlus Vitamins D3 & K2, 2,500 IU / 120 mcg (90 Tablets)",
    image: "1816-naturesplus-vitamin-d3-k2-2500iu-120mcg-90-300x300.webp",
    price: "1,490 EGP",
    href: `${source}/product/naturesplus-vitamin-d3-k2-2500iu-120mcg-90/`,
  },
  {
    brand: "NaturesPlus",
    name: "NaturesPlus Iron 40 mg, 20 mg per Tablet (90 Tablets)",
    image: "1815-naturesplus-iron-40mg-90-tablets-300x300.webp",
    price: "990 EGP",
    href: `${source}/product/naturesplus-iron-40mg-90-tablets/`,
  },
  {
    brand: "Nature’s Way",
    name: "Nature’s Way Krebs Magnesium-Potassium Complex (120 Vegan Tablets)",
    image: "1814-natures-way-krebs-magnesium-potassium-complex-120-300x300.webp",
    price: "1,490 EGP",
    href: `${source}/product/natures-way-krebs-magnesium-potassium-complex-120/`,
  },
];

