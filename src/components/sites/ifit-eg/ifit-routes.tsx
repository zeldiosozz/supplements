"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, ShoppingBag, Star } from "lucide-react";
import {
  ProductCard,
  IfitHome,
  useIfitStore,
  categories,
  goals,
  brands,
  articles,
} from "./ifit-home";
import { bestSellers, bundles, newArrivals, type Product } from "@/features/catalog/fixtures";
import { OrderCheckout } from "@/features/orders/components/order-checkout";
import styles from "./ifit-routes.module.css";

const asset = (name: string) => `/sites/ifit-eg/assets/${name}`;

const extraProducts: Product[] = [
  { brand: "Dymatize", name: "Dymatize ISO 100 Hydrolyzed Whey Protein Isolate", image: "isolate-choc-300x300.webp", price: "See product options", href: "/product/dymatize-iso-100-hydrolyzed-whey-protein-isolate/", variable: true },
  { brand: "Optimum Nutrition", name: "Optimum Nutrition Whey Performance", image: "gsw-5lbs-choco-2-300x300.webp", price: "See product options", href: "/product/optimum-nutrition-whey-performance/", variable: true },
  { brand: "Challenger Nutrition", name: "Challenger Nutrition Whey Protein", image: "serious-mass-choco-300x300.webp", price: "See product options", href: "/product/challenger-nutrition-whey-protein/", variable: true },
  { brand: "Challenger Nutrition", name: "Challenger Nutrition Carbo Extreme", image: "serious-mass-choco-300x300.webp", price: "See product options", href: "/product/challenger-nutrition-carbo-extreme/", variable: true },
  { brand: "Novogen", name: "Novogen Creatine Monohydrate – 60 Servings", image: "DY-Creatine-300x300.webp", price: "See product options", href: "/product/novogen-creatine/", variable: true },
  { brand: "Optimum Nutrition", name: "Optimum Nutrition Platinum HydroWhey", image: "isolate-choc-300x300.webp", price: "See product options", href: "/product/optimum-nutrition-platinum-hydrowhey-flavored/", variable: true },
  { brand: "Limitless Alpha", name: "Limitless Alpha Whey Protein Isolate", image: "Limitless-Alpha-Whey-Protein-Concentrate-1.8-kg-vanilla-300x300.webp", price: "See product options", href: "/product/limitless-alpha-whey-protein-isolate/", variable: true },
];

const allProducts = [...bundles, ...bestSellers, ...newArrivals, ...extraProducts];

const categoryPages = [
  ["/product-category/", "Shop by Category"],
  ["/product-category/accessories/", "Sportswear & Accessories"],
  ["/product-category/accessories/apparel/", "Apparel"],
  ["/product-category/accessories/bags/", "Bags"],
  ["/product-category/accessories/lifting-straps-wraps/", "Lifting Straps & Wraps"],
  ["/product-category/accessories/shakers-bottles/", "Shakers & Bottles"],
  ["/product-category/beauty/", "Beauty"],
  ["/product-category/beauty/biotin/", "Biotin"],
  ["/product-category/beauty/collagen/", "Collagen"],
  ["/product-category/beauty/face-care/", "Face Care"],
  ["/product-category/beauty/hair-skin-and-nails/", "Hair, Skin & Nails"],
  ["/product-category/beauty/skin-care/", "Skin Care"],
  ["/product-category/health/", "Health"],
  ["/product-category/health/healthy-lifestyle/", "Healthy Lifestyle"],
  ["/product-category/health/healthy-lifestyle/womens-health/", "Women’s Health"],
  ["/product-category/health/immune-support/", "Immunity Support"],
  ["/product-category/sport-supplement/", "Supplements"],
  ["/product-category/sport-supplement/aminos-creatine/", "Aminos & Creatine"],
  ["/product-category/sport-supplement/aminos-creatine/bcaa-eaa/", "BCAA & EAA"],
  ["/product-category/sport-supplement/aminos-creatine/creatine/", "Creatine"],
  ["/product-category/sport-supplement/electrolytes-hydration/", "Electrolytes & Hydration"],
  ["/product-category/sport-supplement/pre-workouts/", "Pre-Workouts"],
  ["/product-category/sport-supplement/protein-powders/", "Protein Powders"],
  ["/product-category/sport-supplement/protein-powders/weight-gainer/", "Weight Gainer"],
  ["/product-category/sport-supplement/protein-powders/whey-protein/", "Whey Protein"],
  ["/product-category/sport-supplement/protein-powders/whey-protein-isolate/", "Whey Protein Isolate"],
  ["/product-category/sport-supplement/testosterone-booster/", "Testosterone Boosters"],
  ["/product-category/sport-supplement/weight-loss/", "Weight Loss"],
  ["/product-category/sport-supplement/weight-loss/fat-burners/", "Fat Burners"],
  ["/product-category/vitamins/", "Vitamins"],
  ["/product-category/vitamins/all-essential-vitamins/", "Essential Vitamins"],
  ["/product-category/vitamins/bone-joint/", "Bone & Joint"],
  ["/product-category/vitamins/fish-oil-omegas/", "Fish Oil & Omegas"],
  ["/product-category/vitamins/minerals/", "Minerals"],
  ["/product-category/vitamins/multivitamins/", "Multivitamins"],
  ["/product-category/vitamins/other-vitamins/", "Other Vitamins"],
] as const;

const extraBrands = [
  { name: "ALFA", slug: "alfa", image: "" },
  { name: "DOZOVA", slug: "dozova", image: "" },
  { name: "GHOST", slug: "ghost", image: "" },
  { name: "NEOCELL", slug: "neo-cell", image: "" },
  { name: "RULE1", slug: "rule1", image: "" },
  { name: "SCITEC NUTRITION", slug: "scitec_nutrition", image: "" },
  { name: "STARVILLE", slug: "starville", image: "" },
];
const brandDirectory = [
  ["360 Nutrition", "360-nutrition"], ["Alfa", "alfa"], ["All Max", "all-max"], ["Applied Nutrition", "applied-nutrition"], ["BADD ASS", "badd-ass"], ["Bfeerce", "bfeerce"], ["BOBAI", "bobai"], ["BOLT", "bolt"], ["BPI", "bpi"], ["Breath Day", "breath-day"], ["BSN", "bsn"], ["Carbon", "carbon"], ["Cellucor", "cellucor"], ["Centrum", "centrum"], ["Challenger Nutrition", "challenger_nutrition"], ["Clary", "clary"], ["Dozova", "dozova"], ["DY", "dy"], ["Dymatize", "dymatize"], ["Ghost", "ghost"], ["Glamy Lab", "glamy-lab"], ["Healthera", "healthera"], ["Healthy & Fit", "healthy-fit"], ["HUD", "hud"], ["Hydrensa", "hydrensa"], ["iFit", "ifit"], ["Infinity", "infinity"], ["Isopure", "isopure"], ["Ivy Bears", "ivy-bears"], ["Jarrow Formulas", "jarrow-formulas"], ["JNX", "jnx"], ["Keenceutical", "keenceutical"], ["Kevin Levrone Anabolic", "kevin-levrone-anabolic"], ["Kolagra", "kolagra"], ["Lanature", "lanature"], ["Laperva", "laperva"], ["Life Extension", "life-extension"], ["Limitless Alpha", "limitless_alpha"], ["Limitless Naturals", "limitless-naturals"], ["Lite Bite", "lite-bite"], ["Lytespeed", "lytespeed"], ["Maddovit", "maddovit"], ["Marvelous", "marvelous"], ["Marvelous Nutrition", "marvlous"], ["Max Muscle", "max-muscle"], ["Mazora Slim", "mazora-slim"], ["Muscle Add", "musleadd"], ["Muscletech", "muscletech"], ["MYVI", "myvi"], ["Natrol", "natrol"], ["Natural Factors", "natural-factors"], ["Nature's Way", "natures-way"], ["NaturesPlus", "naturesplus"], ["NeoCell", "neo-cell"], ["Novogen", "novogen"], ["Nowhey", "nowhey"], ["NOW Sports", "now-sports"], ["NOW Vitamins", "now"], ["Nutrabolics", "nutrabolics"], ["Nutrex", "nutrex"], ["Nutriversum", "nutriversum"], ["Nutriville", "nutriville"], ["ON", "on"], ["Optimum Nutrition", "on-optimum"], ["Organic Nation", "organic-nation"], ["Otsuka", "otsuka"], ["Pureganic", "pureganic"], ["Puritans Pride", "puritans-pride"], ["Red Bull", "red-bull"], ["Red REX", "red-rex"], ["RULE1", "rule1"], ["Sanotact", "sanotact"], ["Scitec Nutrition", "scitec_nutrition"], ["Seropipe", "seropipe"], ["Shaan", "shaan"], ["SofiLife", "sofilife"], ["Solaray", "solaray"], ["Sports Series", "sports-series"], ["StarVille", "starville"], ["Superior", "superior"], ["USN", "usn"], ["V-Shop", "v-shop"], ["Victor Martinez", "victor-martinez"], ["WatchMe", "watchme"], ["Waterkind", "waterkind"], ["Wellness Nutrition", "wellness-nutrition"], ["Wind Mill", "wind-mill"], ["Yava Labs", "yava-labs"], ["Youlicious", "youlicious"],
] as const;
const knownBrandAssets = new Map([...brands, ...extraBrands].map((brand) => [brand.slug, brand.image]));
const allBrands = brandDirectory.map(([name, slug]) => ({ name, slug, image: knownBrandAssets.get(slug) || "" }));

const athleteProfiles = [
  { slug: "moe-hadary", name: "Moe hadary", image: "10-300x300.webp", bio: "Mohamed Hadary is a fitness professional and entrepreneur with over 20 years of experience in health, performance, and lifestyle transformation. As a certified IFPA coach, he promotes a practical, results-driven approach to fitness." },
  { slug: "ali-ismail", name: "Ali Ismail", image: "1-300x300.webp" },
  { slug: "monir-kansoh", name: "Monir Kansoh", image: "12-300x300.webp" },
  { slug: "informa", name: "INFORMA", image: "7-1-300x300.webp" },
  { slug: "yassin-gad-el-hak", name: "Yassin Gad El Hak", image: "8-300x300.webp" },
  { slug: "mahmoud-ezz", name: "Mahmoud Ezz", image: "9-300x300.webp" },
  { slug: "ahmed-maged", name: "Ahmed Maged", image: "C-maged-f-309x300.webp" },
  { slug: "kareem-amr", name: "Kareem Amr", image: "10-300x300.webp" },
  { slug: "dr-mohamed-nady", name: "Dr. Mohamed Nady", image: "1-300x300.webp" },
  { slug: "mohamed-osama-sabry", name: "Mohamed Osama Sabry", image: "12-300x300.webp" },
  { slug: "marwan-al-masry", name: "Marwan Al Masry", image: "9-300x300.webp" },
];

const faqs = [
  ["WHICH PAYMENT METHODS ARE THERE AT IFIT?", "Cash on delivery is currently the only payment method. Pay the courier in cash when your order arrives."],
  ["IS THERE BANK TRANSFER OR PAYPAL?", "Bank transfer and PayPal are not available right now. Cash on delivery is the only payment option."],
  ["HOW CAN I PLACE AN ORDER?", "Add your chosen products to the cart, review your order, and follow the checkout steps."],
  ["CAN I REMOVE, ADD, OR CHANGE ITEMS IN MY ORDER AFTER IT HAS BEEN PLACED?", "Contact customer service as soon as possible with your order number. Changes depend on the order’s processing status."],
  ["HOW CAN I CONTACT IFIT CUSTOMER SERVICE TEAM?", "Use the Contact page or the WhatsApp help link to reach the team."],
  ["IS THERE ANY CART/ORDER QUANTITY LIMITATION?", "Product availability and quantity limits are shown on the product page or during checkout."],
  ["WHAT ARE THE WORKING HOURS FOR YOUR SHOP?", "Saturday to Thursday, 9:00 AM to 10:00 PM."],
  ["HOW CAN I GET A DISCOUNT CODE?", "Check current promotions and the offers shown on the iFIT homepage."],
  ["WHY IS NOT MY DISCOUNT CODE WORKING?", "Check the code’s expiry, eligible products, and any minimum order requirements."],
];

function titleCase(value: string) {
  return value.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function productByPath(pathname: string): Product {
  const found = allProducts.find((product) => product.href === pathname);
  if (found) return found;
  const slug = pathname.split("/").filter(Boolean).at(-1) || "product";
  return {
    brand: "iFIT Egypt",
    name: titleCase(slug),
    image: "serious-mass-choco-300x300.webp",
    price: "See product options",
    href: pathname,
    variable: true,
  };
}

function getCategoryTitle(pathname: string) {
  return categoryPages.find(([path]) => path === pathname)?.[1] || titleCase(pathname.split("/").filter(Boolean).at(-1) || "Shop by Category");
}

function getCategoryProducts(pathname: string) {
  const slug = pathname.split("/").filter(Boolean).at(-1)?.toLowerCase() || "";
  if (pathname === "/product-category/" || ["accessories", "apparel", "bags", "lifting-straps-wraps", "shakers-bottles", "testosterone-booster"].includes(slug)) return allProducts.slice(0, 12);
  const filtered = allProducts.filter((product) => {
    const name = `${product.brand} ${product.name}`.toLowerCase();
    if (["beauty", "biotin", "collagen", "face-care", "hair-skin-and-nails", "skin-care"].includes(slug)) return /collagen|skin|beauty|glow|dozova/i.test(name);
    if (["vitamins", "all-essential-vitamins", "multivitamins", "minerals", "bone-joint", "other-vitamins", "womens-health"].includes(slug)) return /vitamin|magnesium|iron|omega|women|collagen/i.test(name);
    if (["health", "healthy-lifestyle", "immune-support"].includes(slug)) return /vitamin|omega|magnesium|collagen|health/i.test(name);
    if (["aminos-creatine", "creatine", "bcaa-eaa"].includes(slug)) return /creatine|amino|bcaa|eaa/i.test(name);
    if (["weight-loss", "fat-burners"].includes(slug)) return /weight|burn|hydrate/i.test(name);
    if (["pre-workouts"].includes(slug)) return /pre-workout|ghost legend/i.test(name);
    if (["electrolytes-hydration"].includes(slug)) return /hydrate|electrolyte/i.test(name);
    if (["protein-powders", "whey-protein", "whey-protein-isolate", "weight-gainer"].includes(slug)) return /whey|protein|mass/i.test(name);
    if (["sport-supplement"].includes(slug)) return /whey|protein|creatine|mass|pre-workout|electrolyte/i.test(name);
    return true;
  });
  return filtered.length >= 4 ? filtered : allProducts.slice(0, 12);
}

function Breadcrumbs({ pathname, title }: { pathname: string; title: string }) {
  const parts = pathname.split("/").filter(Boolean);
  const crumbs = parts.reduce<{ label: string; href: string }[]>((list, part, index) => {
    const href = `/${parts.slice(0, index + 1).join("/")}/`;
    const known = categoryPages.find(([path]) => path === href)?.[1]
      || allBrands.find((brand) => href === `/brands/${brand.slug}/`)?.name
      || titleCase(part);
    list.push({ label: known, href });
    return list;
  }, []);
  return (
    <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
      <Link href="/">Home</Link><span>/</span>
      {crumbs.map((crumb, index) => (
        <span className={styles.crumb} key={crumb.href}>
          {index < crumbs.length - 1 ? <Link href={crumb.href}>{crumb.label}</Link> : <strong>{title}</strong>}
          {index < crumbs.length - 1 && <span>/</span>}
        </span>
      ))}
    </nav>
  );
}

function RouteTitle({ pathname, title, subtitle }: { pathname: string; title: string; subtitle?: string }) {
  return (
    <header className={styles.routeTitle}>
      <Breadcrumbs pathname={pathname} title={title} />
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  );
}

function ProductGrid({ products }: { products: Product[] }) {
  const { addToCart } = useIfitStore();
  return <div className={styles.productGrid}>{products.map((product) => <ProductCard key={product.href} onAdd={addToCart} product={product} />)}</div>;
}

function CatalogArchive({ title, pathname, products }: { title: string; pathname: string; products: Product[] }) {
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const sorted = useMemo(() => {
    const list = [...products];
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "price-low") list.sort((a, b) => Number.parseFloat(a.price.replace(/[^0-9.]/g, "")) - Number.parseFloat(b.price.replace(/[^0-9.]/g, "")));
    if (sort === "price-high") list.sort((a, b) => Number.parseFloat(b.price.replace(/[^0-9.]/g, "")) - Number.parseFloat(a.price.replace(/[^0-9.]/g, "")));
    return list;
  }, [products, sort]);
  const pageProducts = sorted.slice((page - 1) * 12, page * 12);
  const pageCount = Math.max(1, Math.ceil(sorted.length / 12));
  return (
    <main className={styles.page}>
      <div className={styles.catalogLayout}>
        <aside className={styles.catalogSidebar}>
          <h2>Filter by price</h2><div className={styles.priceTrack}><i /></div><button type="button">Filter</button>
          <h2>Category</h2><input aria-label="Search categories" placeholder="Search categories" />
          <nav>{categories.map((category) => <Link href={category.href} key={category.label}>{category.label}</Link>)}</nav>
          <h2>Shop more</h2><nav><Link href="/brands/">Brands</Link><Link href="/on-sale/">Offers</Link><Link href="/bundles/">Bundles</Link></nav>
        </aside>
        <section className={styles.catalogMain}>
          <RouteTitle pathname={pathname} title={title} />
          <div className={styles.catalogToolbar}>
            <label>Sort by <select aria-label="Sort products" onChange={(event) => { setSort(event.target.value); setPage(1); }} value={sort}>
              <option value="featured">Best selling</option><option value="name">Name</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
            </select></label>
            <span>Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, sorted.length)} of {sorted.length} products</span>
          </div>
          <ProductGrid products={pageProducts} />
          {pageCount > 1 && <div className={styles.pagination}><button disabled={page === 1} onClick={() => setPage(page - 1)} type="button"><ArrowLeft size={17} /> Previous</button><span>{page} / {pageCount}</span><button disabled={page === pageCount} onClick={() => setPage(page + 1)} type="button">Next <ArrowRight size={17} /></button></div>}
        </section>
      </div>
    </main>
  );
}

function CategoryDirectory({ pathname }: { pathname: string }) {
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="Shop by Category" subtitle="Browse supplements, vitamins, health, beauty, and accessories." />
      <div className={styles.categoryGrid}>
        {categories.map((category) => <Link className={styles.categoryCard} href={category.href} key={category.href}>
          <Image alt="" height={240} src={asset(category.image)} width={240} /><strong>{category.label}</strong><span>Explore category <ArrowRight size={15} /></span>
        </Link>)}
        {goals.map((goal) => <Link className={styles.goalCard} href={goal.href} key={goal.label}>
          <Image alt="" height={160} src={asset(goal.image)} width={160} /><strong>{goal.label}</strong>
        </Link>)}
      </div>
    </main>
  );
}

function BrandDirectory({ pathname }: { pathname: string }) {
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="Shop by Brand" subtitle="Browse authentic sports nutrition and wellness brands at iFIT Egypt." />
      <div className={styles.brandDirectory}>
        {allBrands.map((brand) => <Link className={styles.brandTile} href={`/brands/${brand.slug}/`} key={brand.slug}>
          {brand.image ? <Image alt={brand.name} height={112} src={asset(brand.image)} width={140} /> : <span className={styles.brandInitials}>{brand.name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("")}</span>}<strong>{brand.name}</strong>
        </Link>)}
      </div>
    </main>
  );
}

function ProductDetail({ pathname }: { pathname: string }) {
  const product = productByPath(pathname);
  const { addToCart } = useIfitStore();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState("Description");
  const [flavor, setFlavor] = useState("Double Rich Chocolate");
  const image = asset(product.image);
  const bullets = product.name.includes("Gold Standard 100% Whey") ? [
    "24 g protein per scoop from whey isolate, concentrate, and peptides.",
    "5.5 g BCAAs inside 11 g of essential amino acids.",
    "Low in sugar and fat, with about 120 kcal per scoop.",
    "Mixes easily with water or milk.",
  ] : [
    `Authentic ${product.brand} product available from iFIT Egypt.`,
    "Product information and serving options are shown on the original product label.",
    "Fast delivery in Cairo, Giza, and Alexandria.",
  ];
  return (
    <main className={`${styles.page} ${styles.productPage}`}>
      <Breadcrumbs pathname={pathname} title={product.name} />
      <div className={styles.productDetail}>
        <div className={styles.productHeroImage}><Image alt={product.name} fill priority sizes="(max-width: 767px) 100vw, 50vw" src={image} /></div>
        <section className={styles.productInfo}>
          <span className={styles.saleLabel}>{product.discount ? "Sale!" : product.brand}</span>
          <h1>{product.name}</h1>
          <p className={styles.detailPrice}>{product.price}{product.oldPrice && <del>{product.oldPrice}</del>}</p>
          <ul>{bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
          {product.variable && <label className={styles.flavorSelect}>Flavor / option<select value={flavor} onChange={(event) => setFlavor(event.target.value)}><option>Double Rich Chocolate</option><option>Vanilla</option><option>Strawberry</option><option>Original</option></select></label>}
          <label className={styles.quantity}>Quantity <input min="1" onChange={(event) => setQuantity(Math.max(1, Number(event.target.value)))} type="number" value={quantity} /></label>
          <button className={styles.addButton} onClick={() => Array.from({ length: quantity }, () => addToCart(product))} type="button"><ShoppingBag size={18} /> Add to cart</button>
          <p className={styles.stockNote}>In stock · Authentic products from authorized distributors</p>
          <div className={styles.deliveryNote}>Fast delivery · Cash on delivery only</div>
        </section>
      </div>
      <div className={styles.detailTabs}>
        <div className={styles.tabButtons}>{["Description", "Additional information", "Disclaimer", "Reviews"].map((tab) => <button aria-pressed={activeTab === tab} key={tab} onClick={() => setActiveTab(tab)} type="button">{tab}</button>)}</div>
        <section><h2>{activeTab}</h2>{activeTab === "Reviews" ? <p>Customer reviews for {product.name} are not connected in this local clone.</p> : <p>{product.name} is available from iFIT Egypt. Check the label and product packaging for ingredient, serving, and usage details. Consult a healthcare professional if you have questions about suitability.</p>}</section>
      </div>
      <section className={styles.relatedProducts}><h2>You may also like</h2><ProductGrid products={allProducts.filter((item) => item.href !== product.href).slice(0, 4)} /></section>
    </main>
  );
}

function ArticleIndex({ pathname }: { pathname: string }) {
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="Latest Articles" subtitle="Guides and practical advice from iFIT Egypt." />
      <div className={styles.articleGrid}>
        {articles.map((article) => <article className={styles.articleTile} key={article.href}>
          <Link className={styles.articleImage} href={article.href}><Image alt="" fill sizes="(max-width: 767px) 90vw, 380px" src={asset(article.image)} /></Link>
          <div><p className={styles.articleMeta}>iFIT Egypt · Health & fitness</p><h2><Link href={article.href}>{article.title}</Link></h2><p>{article.excerpt}</p><Link className={styles.textLink} href={article.href}>Read the article <ArrowRight size={15} /></Link></div>
        </article>)}
      </div>
    </main>
  );
}

function ArticleDetail({ pathname }: { pathname: string }) {
  const article = articles.find((entry) => entry.href === pathname) || articles[0];
  const sections = [
    { heading: "What to know", text: article.excerpt },
    { heading: "Choose what fits your goals", text: "Start with your training routine, food preferences, and the product’s label. Compare serving sizes and ingredients instead of choosing by packaging alone." },
    { heading: "A practical approach", text: "Build your routine around balanced meals, consistent training, and enough rest. Supplements can complement those habits but do not replace them." },
  ];
  return (
    <main className={`${styles.page} ${styles.articleDetail}`}>
      <Breadcrumbs pathname={pathname} title={article.title} />
      <article>
        <p className={styles.articleMeta}>19 May 2026 · iFIT Egypt</p><h1>{article.title}</h1>
        <div className={styles.articleLeadImage}><Image alt="" fill priority sizes="(max-width: 767px) 100vw, 920px" src={asset(article.image)} /></div>
        <p className={styles.articleLead}>{article.excerpt}</p>
        {sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>)}
        <div className={styles.articleCallout}><Star fill="currentColor" size={19} /><span>Need help choosing? Browse the <Link href="/product-category/">iFIT Egypt categories</Link> or <Link href="/contact-us/">contact our team</Link>.</span></div>
      </article>
    </main>
  );
}

function AthleteDirectory({ pathname }: { pathname: string }) {
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="Our Athletes" subtitle="Meet the people who train and grow with iFIT Egypt." />
      <div className={styles.athleteGrid}>{athleteProfiles.map((athlete) => <Link className={styles.athleteTile} href={`/athletic/${athlete.slug}/`} key={athlete.slug}>
        <Image alt={athlete.name} fill sizes="(max-width: 767px) 44vw, 250px" src={asset(athlete.image)} /><strong>{athlete.name}</strong>
      </Link>)}</div>
    </main>
  );
}

function AthleteProfile({ pathname }: { pathname: string }) {
  const slug = pathname.split("/").filter(Boolean).at(-1);
  const athlete = athleteProfiles.find((item) => item.slug === slug) || athleteProfiles[0];
  return (
    <main className={styles.athleteProfile}>
      <div className={styles.athleteHero}><div className={styles.athletePortrait}><Image alt={athlete.name} fill sizes="(max-width: 767px) 100vw, 520px" src={asset(athlete.image)} /></div><div><p>IFIT ATHLETE</p><h1>{athlete.name}</h1></div></div>
      <article><p className={styles.articleMeta}>Home / <Link href="/athletic/">Athletic Profile</Link> / {athlete.name}</p><h2>About</h2><p>{athlete.bio || `${athlete.name} is part of the iFIT athlete community, sharing a commitment to training, health, and an active lifestyle.`}</p><Link className={styles.textLink} href="/athletic/">Meet all athletes <ArrowRight size={15} /></Link></article>
    </main>
  );
}

function CmsPage({ pathname, title, intro, sections }: { pathname: string; title: string; intro: string; sections: { heading: string; text: string }[] }) {
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title={title} subtitle={intro} />
      <article className={styles.cmsBody}>{sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2><p>{section.text}</p></section>)}</article>
    </main>
  );
}

function FaqPage({ pathname }: { pathname: string }) {
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="FAQs" subtitle="Find answers about payment, ordering and promotions." />
      <div className={styles.faqGrid}>{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </main>
  );
}

function ContactPage({ pathname }: { pathname: string }) {
  const [sent, setSent] = useState(false);
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="Questions about an order or a product? Ask us." subtitle="Our team replies by email, usually within one working day." />
      <div className={styles.contactLayout}>
        <form className={styles.contactForm} onSubmit={(event) => { event.preventDefault(); setSent(true); }}>
          <label>Name<input autoComplete="name" required /></label><label>Email<input autoComplete="email" required type="email" /></label><label>Phone<input autoComplete="tel" type="tel" /></label><label>Subject<input required /></label><label>Message<textarea required rows={5} /></label><button type="submit">Send message</button>{sent && <p aria-live="polite">Message preview saved locally. This form is not connected to iFIT customer service.</p>}
        </form>
        <aside><h2>Visit us</h2><p>Zamalek, Cairo, Egypt</p><h2>Working hours</h2><p>Saturday – Thursday · 10:00 AM – 8:00 PM<br />Friday · Closed</p><h2>Reach us directly</h2><p><a href="mailto:contact@ifit-eg.com">contact@ifit-eg.com</a><br /><a href="https://wa.me/201286555553">WhatsApp · +20 128 655 5553</a></p></aside>
      </div>
    </main>
  );
}

function CartPage({ pathname }: { pathname: string }) {
  const { cartLines, addToCart, removeFromCart, clearCart } = useIfitStore();
  const isArabic = pathname.startsWith("/ar/");
  const itemCount = cartLines.reduce((total, line) => total + line.quantity, 0);
  return (
    <main className={styles.page}>
      <RouteTitle pathname={isArabic ? "/cart/" : pathname} title={isArabic ? "سلة المشتريات" : "Cart"} subtitle={isArabic ? "راجع منتجاتك وأدخل بيانات التوصيل." : "Review your items and enter your delivery details."} />
      {cartLines.length === 0 ? <div className={styles.emptyState}><ShoppingBag size={38} /><h2>{isArabic ? "سلة المشتريات فارغة" : "Your cart is currently empty"}</h2><p>{isArabic ? "اكتشف المنتجات وأضف ما تريد إلى سلتك." : "Discover products and add them to your cart."}</p><Link href={isArabic ? "/ar/shop/" : "/shop/"}>{isArabic ? "العودة للتسوق" : "Return to shop"}</Link></div> : <div className={styles.checkoutLayout} dir={isArabic ? "rtl" : "ltr"}>
        <section className={styles.cartTable} aria-label={isArabic ? "منتجات السلة" : "Cart items"}>
          <h2 className={styles.cartSectionTitle}>{isArabic ? `منتجاتك (${itemCount})` : `Your items (${itemCount})`}</h2>
          {cartLines.map(({ product, quantity }) => <div className={styles.cartRow} key={product.href}><Image alt="" height={78} src={asset(product.image)} width={78} /><div><Link href={product.href}>{product.name}</Link><span>{product.price} · {isArabic ? `الكمية: ${quantity}` : `Qty: ${quantity}`}</span><button className={styles.removeCartItem} onClick={() => void removeFromCart(product)} type="button">{isArabic ? "إزالة" : "Remove"}</button></div><button aria-label={isArabic ? `أضف منتجًا آخر: ${product.name}` : `Add another ${product.name}`} onClick={() => void addToCart(product)} type="button">+</button></div>)}
          <Link className={styles.continueCartLink} href={isArabic ? "/ar/shop/" : "/shop/"}>{isArabic ? "متابعة التسوق" : "Continue shopping"}</Link>
        </section>
        <OrderCheckout cartLines={cartLines} isArabic={isArabic} onOrderPlaced={clearCart} />
      </div>}
    </main>
  );
}

function WishlistPage({ pathname }: { pathname: string }) {
  const { wishlist, toggleWishlist } = useIfitStore();
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="Wishlist" />
      {wishlist.length === 0 ? <div className={styles.emptyState}><Heart size={38} /><h2>This wishlist is empty</h2><p>Your saved products will appear here.</p><Link href="/shop/">Return to Shop</Link></div> : <div className={styles.wishlistGrid}>{wishlist.map((product) => <div key={product.href}><ProductGrid products={[product]} /><button className={styles.removeSaved} onClick={() => toggleWishlist(product)} type="button">Remove from wishlist</button></div>)}</div>}
    </main>
  );
}

function AccountPage({ pathname }: { pathname: string }) {
  const [message, setMessage] = useState(false);
  return (
    <main className={styles.page}>
      <RouteTitle pathname={pathname} title="My Account" />
      <form className={styles.accountForm} onSubmit={(event) => { event.preventDefault(); setMessage(true); }}><h2>Login</h2><label>Username or email address<input autoComplete="username" required /></label><label>Password<input autoComplete="current-password" required type="password" /></label><label className={styles.remember}><input type="checkbox" /> Remember me</label><button type="submit">Log in</button><a href="#lost-password">Lost your password?</a>{message && <p aria-live="polite">Account access is not connected in this local clone. No login details were sent.</p>}</form>
    </main>
  );
}

function RouteContent({ pathname }: { pathname: string }) {
  if (pathname === "/ar/") return <IfitHome />;
  if (pathname === "/ar/cart/") return <CartPage pathname={pathname} />;
  if (pathname.startsWith("/ar/")) return <div dir="rtl" lang="ar"><RouteContent pathname={pathname.slice(3)} /></div>;
  if (pathname.startsWith("/product/")) return <ProductDetail pathname={pathname} />;
  if (pathname.startsWith("/product-category/")) {
    if (pathname === "/product-category/") return <CategoryDirectory pathname={pathname} />;
    return <CatalogArchive pathname={pathname} title={getCategoryTitle(pathname)} products={getCategoryProducts(pathname)} />;
  }
  if (pathname.startsWith("/brands/")) {
    if (pathname === "/brands/") return <BrandDirectory pathname={pathname} />;
    const slug = pathname.split("/").filter(Boolean).at(-1);
    const brand = allBrands.find((entry) => entry.slug === slug);
    const title = brand?.name || titleCase(slug || "Brand");
    const products = allProducts.filter((product) => product.brand.toLowerCase().replace(/[^a-z0-9]/g, "").includes(title.toLowerCase().replace(/[^a-z0-9]/g, "")));
    return <CatalogArchive pathname={pathname} title={title} products={products.length ? products : allProducts.slice(0, 12)} />;
  }
  if (pathname.startsWith("/athletic/")) return pathname === "/athletic/" ? <AthleteDirectory pathname={pathname} /> : <AthleteProfile pathname={pathname} />;
  if (pathname === "/blog/") return <ArticleIndex pathname={pathname} />;
  if (articles.some((article) => article.href === pathname)) return <ArticleDetail pathname={pathname} />;
  if (["/shop/", "/on-sale/", "/bundles/"].includes(pathname)) {
    const title = pathname === "/bundles/" ? "Bundles" : pathname === "/on-sale/" ? "Offers" : "Shop";
    const products = pathname === "/bundles/" ? bundles : pathname === "/on-sale/" ? allProducts.filter((product) => product.discount) : allProducts;
    return <CatalogArchive pathname={pathname} title={title} products={products.length ? products : allProducts} />;
  }
  if (pathname === "/faqs/") return <FaqPage pathname={pathname} />;
  if (pathname === "/contact-us/") return <ContactPage pathname={pathname} />;
  if (pathname === "/cart/") return <CartPage pathname={pathname} />;
  if (pathname === "/wishlist/") return <WishlistPage pathname={pathname} />;
  if (pathname === "/my-account/") return <AccountPage pathname={pathname} />;
  if (pathname === "/lp/december-rewards/") return <main className={`${styles.page} ${styles.campaign}`}><RouteTitle pathname={pathname} title="December Rewards" subtitle="Shop this month’s iFIT offers." /><Image alt="December rewards at iFIT Egypt" className={styles.campaignImage} height={600} src={asset("december-rewards-home-desktop-en.webp")} width={1880} /><Link className={styles.primaryButton} href="/on-sale/">Shop offers</Link></main>;
  const staticPages: Record<string, { title: string; intro: string; sections: { heading: string; text: string }[] }> = {
    "/about/": { title: "About iFit Egypt", intro: "Empowering your journey to a better life.", sections: [{ heading: "Our purpose", text: "At iFit Egypt, we believe that true fitness is the foundation of a better life. We are your partner in health, providing authentic nutrition and guidance for daily life." }, { heading: "Our community", text: "We work with trusted brands, athletes, and customers across Egypt to make wellness products easier to discover." }] },
    "/ifit-promise/": { title: "The iFIT Promise", intro: "Authentic products and a helpful shopping experience.", sections: [{ heading: "Authenticity", text: "Products are sourced from brands or their authorized distributors." }, { heading: "Service", text: "The iFIT team is available to help with product and order questions." }] },
    "/privacy-policy/": { title: "Privacy Policy", intro: "How customer information is handled when using iFIT Egypt.", sections: [{ heading: "Information and orders", text: "Account and order information is used to operate the store, support customers, and process purchases." }, { heading: "Choices", text: "Contact iFIT Egypt with questions about account information or privacy choices." }] },
    "/return-exchange-policy/": { title: "Return & Exchange Policy", intro: "Information about returns and exchanges.", sections: [{ heading: "Contact customer service", text: "Contact the iFIT team with your order number and the reason for your request so they can review the available options." }, { heading: "Product condition", text: "Keep products and their packaging in the condition received until your request has been reviewed." }] },
    "/shipping-policy/": { title: "Shipping Policy", intro: "Delivery information for iFIT Egypt orders.", sections: [{ heading: "Delivery areas", text: "Delivery is available in Cairo, Giza, Alexandria, and other supported locations shown during checkout." }, { heading: "Delivery time", text: "The homepage lists typical delivery as one to two business days in Cairo, Giza, and Alexandria." }] },
    "/terms-conditions/": { title: "Terms & Conditions", intro: "Terms for using the iFIT Egypt online store.", sections: [{ heading: "Using the site", text: "Product availability, prices, and delivery information can change. Confirm the final details shown on the live iFIT store before placing an order." }, { heading: "Product information", text: "Read labels and product instructions carefully. Contact a qualified professional if you have questions about a supplement." }] },
  };
  const page = staticPages[pathname];
  if (page) return <CmsPage pathname={pathname} {...page} />;
  if (pathname === "/about-us/" || pathname === "/terms-and-conditions/") return <CmsPage pathname={pathname} title={titleCase(pathname.split("/")[1])} intro="This page uses the local iFIT informational page template." sections={[{ heading: "Information", text: "Visit the corresponding iFIT page for current details." }]} />;
  return <CmsPage pathname={pathname} title={titleCase(pathname.split("/").filter(Boolean).at(-1) || "iFIT Egypt")} intro="Explore products and information from iFIT Egypt." sections={[{ heading: "Browse iFIT Egypt", text: "Use the local navigation to browse categories, products, brands, and guides." }]} />;
}

export function IfitRoutePage({ pathname }: { pathname: string }) {
  return <RouteContent pathname={pathname} />;
}
