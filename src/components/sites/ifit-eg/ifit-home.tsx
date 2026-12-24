"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  ChevronDown,
  CircleHelp,
  CreditCard,
  Heart,
  Mail,
  Menu,
  Search,
  ShoppingBag,
  Truck,
  UserRound,
  X,
  Headset,
  Check,
} from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import styles from "./ifit-home.module.css";
import { bestSellers, bundles, newArrivals, type FeaturedProductShelves, type Product } from "@/features/catalog/fixtures";
import { useStorefrontLocale } from "./ifit-locale";
import { arabicArticleExcerpts, arabicArticles, arabicHeroSlides, athleteLabels, categoryLabels, goalLabels } from "./ifit-localized-content";

const source = "";
const asset = (name: string) => `/sites/ifit-eg/assets/${name}`;

type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};


type CartLine = { product: Product; quantity: number };
type IfitStore = {
  cartLines: CartLine[];
  wishlist: Product[];
  featuredProducts: FeaturedProductShelves | null;
  addToCart: (product: Product) => Promise<void>;
  removeFromCart: (product: Product) => Promise<void>;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  isWishlisted: (product: Product) => boolean;
};

type CartSnapshot = { items: CartLine[]; itemCount: number };

function isProduct(value: unknown): value is Product {
  if (!value || typeof value !== "object") return false;
  const product = value as Record<string, unknown>;
  return typeof product.brand === "string"
    && typeof product.name === "string"
    && typeof product.image === "string"
    && typeof product.price === "string"
    && typeof product.href === "string";
}

function isCartSnapshot(value: unknown): value is CartSnapshot {
  if (!value || typeof value !== "object") return false;
  const snapshot = value as Record<string, unknown>;
  return Array.isArray(snapshot.items)
    && typeof snapshot.itemCount === "number"
    && snapshot.items.every((item) => Boolean(item) && typeof item === "object"
      && isProduct((item as Record<string, unknown>).product)
      && Number.isInteger((item as Record<string, unknown>).quantity)
      && ((item as Record<string, unknown>).quantity as number) >= 1
      && ((item as Record<string, unknown>).quantity as number) <= 99);
}

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const line = value as Record<string, unknown>;
  return isProduct(line.product) && Number.isInteger(line.quantity) && (line.quantity as number) >= 1 && (line.quantity as number) <= 99;
}

function isFeaturedProductShelves(value: unknown): value is FeaturedProductShelves {
  if (!value || typeof value !== "object") return false;
  const shelves = value as Record<string, unknown>;
  return ["bundles", "bestSellers", "newArrivals"].every((key) => Array.isArray(shelves[key]) && shelves[key].every(isProduct));
}

function productSlug(product: Product): string {
  return product.href.split("/").filter(Boolean).at(-1) ?? "";
}

function mergeRemoteCart(remoteItems: CartLine[], localItems: CartLine[]): CartLine[] {
  const remoteSlugs = new Set(remoteItems.map(({ product }) => productSlug(product)));
  return [...remoteItems, ...localItems.filter(({ product }) => !remoteSlugs.has(productSlug(product)))];
}

const IfitStoreContext = createContext<IfitStore | null>(null);

export function useIfitStore() {
  const store = useContext(IfitStoreContext);
  if (!store) throw new Error("iFIT page controls must be inside IfitFrame.");
  return store;
}

export const navItems: NavItem[] = [
  { label: "Home", href: `${source}/` },
  {
    label: "Offers",
    href: `${source}/on-sale/`,
    children: [
      { label: "On Sale", href: `${source}/on-sale/` },
      { label: "Bundles", href: `${source}/bundles/` },
    ],
  },
  {
    label: "Supplements",
    href: `${source}/product-category/sport-supplement/`,
    children: [
      { label: "Protein Powders", href: `${source}/product-category/sport-supplement/protein-powders/` },
      { label: "Aminos & Creatine", href: `${source}/product-category/sport-supplement/aminos-creatine/` },
      { label: "Weight Loss", href: `${source}/product-category/sport-supplement/weight-loss/` },
      { label: "Pre-workouts", href: `${source}/product-category/sport-supplement/pre-workouts/` },
      { label: "Testosterone Boosters", href: `${source}/product-category/sport-supplement/testosterone-booster/` },
      { label: "Electrolytes & Hydration", href: `${source}/product-category/sport-supplement/electrolytes-hydration/` },
    ],
  },
  {
    label: "Vitamins",
    href: `${source}/product-category/vitamins/`,
    children: [
      { label: "Essential Vitamins", href: `${source}/product-category/vitamins/all-essential-vitamins/` },
      { label: "Multivitamins", href: `${source}/product-category/vitamins/multivitamins/` },
      { label: "Minerals", href: `${source}/product-category/vitamins/minerals/` },
      { label: "Bone & Joint", href: `${source}/product-category/vitamins/bone-joint/` },
      { label: "Fish Oil & Omegas", href: `${source}/product-category/vitamins/fish-oil-omegas/` },
      { label: "Other Vitamins", href: `${source}/product-category/vitamins/other-vitamins/` },
    ],
  },
  {
    label: "Health",
    href: `${source}/product-category/health/`,
    children: [
      { label: "Immunity Support", href: `${source}/product-category/health/immune-support/` },
      { label: "Healthy Lifestyle", href: `${source}/product-category/health/healthy-lifestyle/` },
    ],
  },
  {
    label: "Beauty",
    href: `${source}/product-category/beauty/`,
    children: [
      { label: "Biotin", href: `${source}/product-category/beauty/biotin/` },
      { label: "Collagen", href: `${source}/product-category/beauty/collagen/` },
      { label: "Hair, Skin & Nails", href: `${source}/product-category/beauty/hair-skin-and-nails/` },
      { label: "Face Care", href: `${source}/product-category/beauty/face-care/` },
      { label: "Skin Care", href: `${source}/product-category/beauty/skin-care/` },
    ],
  },
  {
    label: "Sportswear & Accessories",
    href: `${source}/product-category/accessories/`,
    children: [
      { label: "Apparel", href: `${source}/product-category/accessories/apparel/` },
      { label: "Bags", href: `${source}/product-category/accessories/bags/` },
      { label: "Shakers & Bottles", href: `${source}/product-category/accessories/shakers-bottles/` },
      { label: "Lifting Straps & Wraps", href: `${source}/product-category/accessories/lifting-straps-wraps/` },
    ],
  },
  {
    label: "Brands",
    href: `${source}/brands/`,
    children: [
      { label: "Puritans Pride", href: `${source}/brands/puritans-pride/` },
      { label: "NOW Vitamins", href: `${source}/brands/now/` },
      { label: "Nature’s Way", href: `${source}/brands/natures-way/` },
      { label: "SofiLife", href: `${source}/brands/sofilife/` },
      { label: "Limitless Alpha", href: `${source}/brands/limitless_alpha/` },
      { label: "Natrol", href: `${source}/brands/natrol/` },
      { label: "Limitless Naturals", href: `${source}/brands/limitless-naturals/` },
      { label: "iFit", href: `${source}/brands/ifit/` },
      { label: "Optimum Nutrition", href: `${source}/brands/on-optimum/` },
      { label: "Muscle Add", href: `${source}/brands/musleadd/` },
      { label: "Nutrex", href: `${source}/brands/nutrex/` },
      { label: "Organic Nation", href: `${source}/brands/organic-nation/` },
    ],
  },
  { label: "Athletes", href: `${source}/athletic/` },
  { label: "العربية", href: `${source}/ar/` },
];

export const categories = [
  { label: "SUPPLEMENTS", image: "supplements-700x700.webp", mobile: "supplements-380x380.webp", href: `${source}/product-category/sport-supplement/` },
  { label: "VITAMINS", image: "vitamins_-700x700.webp", mobile: "vitamins_-380x380.webp", href: `${source}/product-category/vitamins/` },
  { label: "HEALTH", image: "health_-700x700.webp", mobile: "health_-380x380.webp", href: `${source}/product-category/health/` },
  { label: "BEAUTY", image: "beauty-700x700.webp", mobile: "beauty-380x380.webp", href: `${source}/product-category/beauty/` },
];

export const goals = [
  { label: "WHEY PROTEIN", image: "whey-protein-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/protein-powders/` },
  { label: "WHEY PROTEIN ISOLATE", image: "whey-protein-isolate-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/protein-powders/whey-protein-isolate/` },
  { label: "MASS GAINERS", image: "weight-gainer-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/protein-powders/weight-gainer/` },
  { label: "BCAA & EAA", image: "bcaa-eaa-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/aminos-creatine/bcaa-eaa/` },
  { label: "CREATINE", image: "creatine-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/aminos-creatine/creatine/` },
  { label: "WEIGHT LOSS", image: "weight-loss-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/weight-loss/` },
  { label: "WOMEN’S HEALTH", image: "womens-health-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/health/healthy-lifestyle/womens-health/` },
  { label: "FAT BURNERS", image: "fat-burners-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/weight-loss/fat-burners/` },
  { label: "PRE-WORKOUTS", image: "pre-workouts-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/sport-supplement/pre-workouts/` },
  { label: "MULTIVITAMINS", image: "multivitamins-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/vitamins/multivitamins/` },
  { label: "FISH OIL & OMEGAS", image: "fish-oil-omegas-category-1200-warm-gray-300x300.webp", href: `${source}/product-category/vitamins/fish-oil-omegas/` },
];

export const athletes = [
  { name: "MOE HADARY", slug: "moe-hadary", image: "10-300x300.webp" },
  { name: "ALI ISMAIL", slug: "ali-ismail", image: "1-300x300.webp" },
  { name: "MONIR KANSOH", slug: "monir-kansoh", image: "12-300x300.webp" },
  { name: "INFORMA", slug: "informa", image: "7-1-300x300.webp" },
  { name: "YASSIN GAD EL HAK", slug: "yassin-gad-el-hak", image: "8-300x300.webp" },
  { name: "MAHMOUD EZZ", slug: "mahmoud-ezz", image: "9-300x300.webp" },
  { name: "AHMED MAGED", slug: "ahmed-maged", image: "C-maged-f-309x300.webp" },
  { name: "KAREEM AMR", slug: "kareem-amr", image: "10-300x300.webp" },
  { name: "DR. MOHAMED NADY", slug: "dr-mohamed-nady", image: "1-300x300.webp" },
  { name: "MOHAMED OSAMA SABRY", slug: "mohamed-osama-sabry", image: "12-300x300.webp" },
  { name: "MARWAN AL MASRY", slug: "marwan-al-masry", image: "9-300x300.webp" },
];

export const brands = [
  { name: "OPTIMUM NUTRITION", image: "on-optimum-brand-logo-500-300x300.webp", slug: "on-optimum" },
  { name: "MAX MUSCLE", image: "max-muscle-brand-logo-500-300x300.webp", slug: "max-muscle" },
  { name: "MUSCLE ADD", image: "musleadd-brand-logo-500-300x300.webp", slug: "musleadd" },
  { name: "NOW VITAMINS", image: "now-brand-logo-500-300x300.webp", slug: "now" },
  { name: "NUTRIVILLE", image: "nutriville-brand-logo-500-300x300.webp", slug: "nutriville" },
  { name: "ORGANIC NATION", image: "oragnic-nutrition-brand-logo-500-300x300.webp", slug: "organic-nation" },
  { name: "SOLARAY", image: "solaray-brand-logo-500-300x300.webp", slug: "solaray" },
  { name: "LIMITLESS ALPHA", image: "limitless_alpha-brand-logo-500-300x300.webp", slug: "limitless_alpha" },
  { name: "PURITANS PRIDE", image: "puritans-pride-brand-logo-500-300x300.webp", slug: "puritans-pride" },
  { name: "NATURE’S WAY", image: "natures-way-brand-logo-500-300x300.webp", slug: "natures-way" },
  { name: "SOFILIFE", image: "sofilife-brand-logo-500-300x300.webp", slug: "sofilife" },
  { name: "NATROL", image: "natrol-brand-logo-500-300x300.webp", slug: "natrol" },
  { name: "LIMITLESS NATURALS", image: "limitless-naturals-brand-logo-500-300x300.webp", slug: "limitless-naturals" },
  { name: "IFIT", image: "ifit-brand-logo-500-300x300.webp", slug: "ifit" },
  { name: "NUTREX", image: "nutrex-brand-logo-500-300x300.webp", slug: "nutrex" },
  { name: "RED REX", image: "red-rex-brand-logo-500-300x300.webp", slug: "red-rex" },
];

const reviews = [
  { text: "ممتاز وانصح بيه", author: "mostafa mohamed", product: "Limitless Alpha Creatine Monohydrate Micronized Powder" },
  { text: "الطعم تحفه 👌🫶🏼", author: "mnasr870", product: "Dymatize ISO 100 Protein Isolate" },
  { text: "منتج ممتاز و اصلي و التوصيل سريع جدا", author: "eladly123", product: "Optimum Nutrition Whey Performance" },
  { text: "The product is original and the packaging method is good and safe.", author: "sameh.smi80", product: "CHALLENGER NUTRITION WHEY PROTEIN" },
  { text: "المنتج وصل سريعا خلال يومين.. وصل مغلف وفي حالة جيدة", author: "محمد احمد ابوزيد", product: "Novogen Creatine Monohydrate – 60 Servings" },
  { text: "Good product Great results 👌🏽", author: "Ahmed Hassan", product: "DY Nutrition Monohydrate Creatine 60 Servings" },
];

export const articles = [
  {
    image: "pp-blog-400x267.webp",
    title: "The Protein Battle from Optimum Nutrition: Gold Standard vs. Isolate vs. HydroWhey",
    excerpt: "One of the most common questions we hear is “which one is the best to reach my goals?” Today, we break them down clearly so you can choose.",
    href: `${source}/the-protein-battle-from-optimum-nutrition-gold-standard-vs-isolate-vs-hydrowhey/`,
  },
  {
    image: "omega-3-400x267.webp",
    title: "All About Omega-3: Small Capsule, Big Impact on Your Heart, Brain & Joints",
    excerpt: "What if one small capsule could quietly protect your heart, sharpen your mind, and keep your joints moving smoothly?",
    href: `${source}/all-about-omega-3-small-capsule-big-impact-on-your-heart-brain-joints/`,
  },
  {
    image: "electrolytes-400x267.webp",
    title: "Why Water Isn’t Enough: The iFit Guide to Smarter Hydration",
    excerpt: "Your body doesn’t just lose water — it loses the electrolytes that power energy, focus and muscle performance.",
    href: `${source}/why-water-isnt-enough-the-ifit-guide-to-smarter-hydration/`,
  },
  {
    image: "blog-1.jpg-400x267.webp",
    title: "Aminos Explained: When Do You Need Them and When You Don’t",
    excerpt: "The moment you step into a gym, you’ll hear two different opinions. Let’s break down what the science says.",
    href: `${source}/aminos-explained-when-do-you-need-them-and-when-you-dont/`,
  },
  {
    image: "amino-400x267.webp",
    title: "Beginner’s guide to creatine",
    excerpt: "If you walk into any gym and ask what supplement matters most, the definitive answer is often creatine.",
    href: `${source}/beginners-guide-to-creatine/`,
  },
  {
    image: "blog-2.jpg-400x267.webp",
    title: "What is “Whey Protein”? And Which Type is Right for Me?",
    excerpt: "If you’re just starting out, whey protein can feel confusing. Here’s a clear guide to the main types.",
    href: `${source}/whey-protein-types-guide-egypt/`,
  },
];

const heroSlides = [
  {
    desktop: "december-rewards-home-desktop-en-1.webp",
    mobile: "december-rewards-home-mobile-en-1.webp",
    href: `${source}/lp/december-rewards/`,
    alt: "December rewards at iFIT Egypt",
  },
  {
    desktop: "ghost-new-arrivals-home-desktop-en.webp",
    mobile: "ghost-new-arrivals-home-mobile-en.webp",
    href: `${source}/brands/ghost/`,
    alt: "Ghost new arrivals",
  },
  {
    desktop: "home-hero-chocolate-desktop-en.webp",
    mobile: "home-hero-chocolate-mobile-en.webp",
    href: `${source}/brands/scitec_nutrition/`,
    alt: "Scitec Nutrition 100% Whey Protein Professional",
  },
  {
    desktop: "neocell-home-banner-desktop-en.webp",
    mobile: "neocell-home-banner-mobile-en.webp",
    href: `${source}/brands/neo-cell/`,
    alt: "NeoCell collagen new arrivals",
  },
  {
    desktop: "main-banner-desktop-alfa.webp",
    mobile: "main-banner-mobile.webp",
    href: `${source}/brands/alfa/`,
    alt: "Alfa wellness essentials new arrivals",
  },
  {
    desktop: "main-banner-desktopglamylab-1.webp",
    mobile: "main-banner-mobileglamylab.webp",
    href: `${source}/product-category/beauty/`,
    alt: "Glamy Lab skincare collection",
  },
  {
    desktop: "desktop-english.webp",
    mobile: "main-banner-mobile-english.webp",
    href: `${source}/brands/starville/`,
    alt: "StarVille skincare new arrivals",
  },
];

function IconButton({
  label,
  children,
  onClick,
  className,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button aria-label={label} className={`${styles.iconButton} ${className ?? ""}`} onClick={onClick} type="button">
      {children}
    </button>
  );
}

function SearchForm({ className }: { className?: string }) {
  const locale = useStorefrontLocale();
  return (
    <form action={locale.href(`${source}/`)} className={`${styles.searchForm} ${className ?? ""}`} method="get" role="search">
      <Search aria-hidden="true" size={19} strokeWidth={1.8} />
      <input aria-label={locale.isArabic ? "البحث عن منتجات" : "Search products"} name="s" placeholder={locale.t("Search products...")} />
      <button aria-label={locale.isArabic ? "بحث" : "Submit search"} type="submit">{locale.isArabic ? "بحث" : "Search"}</button>
    </form>
  );
}

function AnnouncementBar() {
  const locale = useStorefrontLocale();
  const [paused, setPaused] = useState(false);
  const lines = [
    ["100% ORIGINAL", "ONLY FROM AUTHORIZED BRANDS AND DISTRIBUTORS"],
    ["STORED RIGHT", "TEMPERATURE AND HUMIDITY CONTROLLED, TO MEDICINE STORAGE STANDARDS"],
    ["NEW IN", "DISCOVER OUR BEAUTY SECTION, NOW ON IFIT"],
    ["CASH ON DELIVERY", "PAY IN CASH WHEN YOUR ORDER ARRIVES"],
  ];

  return (
    <div className={styles.announcement}>
      <div className={`${styles.tickerTrack} ${paused ? styles.tickerPaused : ""}`}>
        {[...lines, ...lines].map(([eyebrow, message], index) => (
          <span className={styles.tickerItem} key={`${eyebrow}-${index}`}>
            <strong>{locale.t(eyebrow)}</strong><span>{locale.t(message)}</span><i aria-hidden="true">◆</i>
          </span>
        ))}
      </div>
      <button aria-label={locale.isArabic ? (paused ? "استئناف الإعلانات" : "إيقاف الإعلانات") : (paused ? "Resume announcements" : "Pause announcements")} className={styles.pauseTicker} onClick={() => setPaused(!paused)} type="button">
        {paused ? "▶" : "Ⅱ"}
      </button>
    </div>
  );
}

function MobileDrawer({ onClose }: { onClose: () => void }) {
  const locale = useStorefrontLocale();
  return (
    <div className={styles.drawerOverlay}>
      <button aria-label="Close menu" className={styles.drawerBackdrop} onClick={onClose} type="button" />
      <aside aria-label="Main menu" className={styles.mobileDrawer}>
        <div className={styles.drawerHead}>
          <Link aria-label="NUTRIOM" href={locale.href("/")}>
            <Image alt="NUTRIOM" height={94} src={asset("nutriom-logo.png")} width={420} />
          </Link>
        </div>
        <nav aria-label={locale.isArabic ? "القائمة الرئيسية" : "Mobile navigation"} className={styles.mobileNav}>
          {navItems.map((item) => (
            item.children ? (
              <details className={styles.mobileNavGroup} key={item.label}>
                <summary>{locale.t(item.label)}<ChevronDown aria-hidden="true" size={18} /></summary>
                <div className={styles.mobileSubmenu}>
                  {item.children.map((child) => <a href={locale.href(child.href)} key={child.label}>{locale.t(child.label)}</a>)}
                </div>
              </details>
            ) : (
              <a className={styles.mobileNavLink} data-language-switch={item.href === "/ar/" ? "true" : undefined} href={item.href === "/ar/" ? locale.switchHref : locale.href(item.href)} key={item.label}>{item.href === "/ar/" && locale.isArabic ? "English" : locale.t(item.label)}</a>
            )
          ))}
        </nav>
        <div className={styles.drawerExtras}>
          <h3>{locale.t("Useful links")}</h3>
          <div className={styles.drawerQuickLinks}>
            <a href={locale.href(`${source}/wishlist/`)}><Heart size={18} />{locale.t("Wishlist")}</a>
            <a href={locale.href(`${source}/faqs/`)}><CircleHelp size={18} />{locale.t("FAQs")}</a>
            <a href={locale.href(`${source}/contact-us/`)}><Mail size={18} />{locale.t("Contact")}</a>
            <a href={locale.href(`${source}/my-account/`)}><UserRound size={18} />{locale.t("My Account")}</a>
          </div>
          <h3>{locale.t("Follow us")}</h3>
          <div className={styles.drawerSocials}>
            <a aria-label="Facebook" href="https://www.facebook.com/Ifit.Egypt"><span>f</span></a>
            <a aria-label="Instagram" href="https://www.instagram.com/ifit.eg/"><span>◎</span></a>
            <a aria-label="TikTok" href="https://www.tiktok.com/@ifit.eg"><span>♪</span></a>
            <a aria-label="YouTube" href="https://www.youtube.com/@ifit-eg2303"><span>▶</span></a>
          </div>
        </div>
      </aside>
      <button aria-label="Close menu" className={`${styles.drawerClose} ${styles.menuClose}`} onClick={onClose} type="button"><X size={25} /></button>
    </div>
  );
}

function CartDrawer({ lines, onClose }: { lines: CartLine[]; onClose: () => void }) {
  const locale = useStorefrontLocale();
  const count = lines.reduce((total, line) => total + line.quantity, 0);
  return (
    <div className={styles.drawerOverlay}>
      <button aria-label={locale.isArabic ? "إغلاق السلة" : "Close cart"} className={styles.drawerBackdrop} onClick={onClose} type="button" />
      <aside aria-label={locale.isArabic ? "سلة المشتريات" : "Your cart"} className={`${styles.mobileDrawer} ${styles.cartDrawer}`}>
        <div className={styles.drawerHead}>
          <h2>{locale.isArabic ? "سلة المشتريات" : "Your Cart"} <span>({count})</span></h2>
          <button aria-label={locale.isArabic ? "إغلاق السلة" : "Close cart"} className={styles.drawerClose} onClick={onClose} type="button"><X size={25} /></button>
        </div>
        {lines.length === 0 ? (
          <p className={styles.emptyCart}>{locale.isArabic ? "سلة المشتريات فارغة." : "No products in the cart."}</p>
        ) : (
          <div className={styles.cartLines}>
            {lines.map(({ product, quantity }) => (
              <div className={styles.cartLine} key={product.name}>
                <Image alt="" height={68} src={asset(product.image)} width={68} />
                <div><strong>{locale.productName(product)}</strong><span>{locale.isArabic ? "الكمية" : "Qty"}: {quantity} · {product.price}</span></div>
              </div>
            ))}
            <a className={styles.checkoutButton} href={locale.href(`${source}/cart/`)}>{locale.isArabic ? "عرض السلة" : "View cart"}</a>
          </div>
        )}
        <a className={styles.continueShopping} href={locale.href(`${source}/shop/`)}>{locale.isArabic ? "متابعة التسوق" : "Continue shopping"}</a>
      </aside>
    </div>
  );
}

function SiteHeader({
  count,
  onOpenCart,
  onOpenMenu,
}: {
  count: number;
  onOpenCart: () => void;
  onOpenMenu: () => void;
}) {
  const locale = useStorefrontLocale();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  return (
    <>
      <AnnouncementBar />
      <div className={styles.stickyHeader}>
        <div className={styles.headerRow}>
          <button aria-label={locale.t("Menu")} className={styles.mobileMenuButton} onClick={onOpenMenu} type="button"><Menu size={24} /></button>
          <Link aria-label="NUTRIOM" className={styles.logo} href={locale.href("/")}>
            <Image alt="NUTRIOM" height={94} priority src={asset("nutriom-logo.png")} width={420} />
          </Link>
          <SearchForm className={styles.desktopSearch} />
          <div className={styles.headerShortcuts}>
            <a href={locale.href(`${source}/wishlist/`)}><Heart size={23} strokeWidth={1.6} /><span>{locale.t("Wishlist")}</span></a>
            <a href={locale.href(`${source}/faqs/`)}><CircleHelp size={23} strokeWidth={1.6} /><span>{locale.t("FAQs")}</span></a>
            <a href={locale.href(`${source}/contact-us/`)}><Mail size={23} strokeWidth={1.6} /><span>{locale.t("Contact")}</span></a>
            <a href={locale.href(`${source}/my-account/`)}><UserRound size={23} strokeWidth={1.6} /><span>{locale.t("My Account")}</span></a>
          </div>
          <div className={styles.mobileActions}>
            <IconButton className={styles.mobileSearchButton} label={locale.isArabic ? "فتح البحث" : "Toggle search panel"} onClick={() => setMobileSearchOpen(!mobileSearchOpen)}>
              {mobileSearchOpen ? <X size={20} /> : <Search size={20} />}
            </IconButton>
            <IconButton className={styles.mobileCartButton} label={locale.isArabic ? "سلة المشتريات" : "View your shopping cart"} onClick={onOpenCart}>
              <ShoppingBag size={22} /><span>{count}</span>
            </IconButton>
          </div>
        </div>
        {mobileSearchOpen && <SearchForm className={styles.mobileSearchPanel} />}
        <nav aria-label={locale.isArabic ? "القائمة الرئيسية" : "Primary Navigation"} className={styles.desktopNav}>
          <div className={styles.navInner}>
            <ul className={styles.navList}>
              {navItems.map((item, index) => (
                <li className={styles.navItem} key={item.label}>
                  {item.children ? (
                    <>
                      <a href={locale.href(item.href)}>{index === 1 && <BadgePercent aria-hidden="true" size={15} className={styles.offerMark} />}{locale.t(item.label)}<ChevronDown aria-hidden="true" size={13} /></a>
                      <div className={styles.navDropdown}>
                        {item.children.map((child) => <a href={locale.href(child.href)} key={child.label}>{locale.t(child.label)}</a>)}
                      </div>
                    </>
                  ) : (
                    <a data-language-switch={item.href === "/ar/" ? "true" : undefined} href={item.href === "/ar/" ? locale.switchHref : locale.href(item.href)}>{item.label === "العربية" && <span className={styles.flag} aria-hidden="true">{locale.isArabic ? "🇬🇧" : "🇪🇬"}</span>}{item.href === "/ar/" && locale.isArabic ? "English" : locale.t(item.label)}</a>
                  )}
                </li>
              ))}
            </ul>
            <button aria-label={locale.isArabic ? "سلة المشتريات" : "View your shopping cart"} className={styles.desktopCartButton} onClick={onOpenCart} type="button">
              <span>{count ? (locale.isArabic ? `${count} منتج` : `${count} items`) : "0 EGP"}</span><ShoppingBag size={22} /><b>{count}</b>
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}

function HeroSlider() {
  const locale = useStorefrontLocale();
  const slides = locale.isArabic ? arabicHeroSlides : heroSlides;
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive((slide) => (slide + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const change = (delta: number) => setActive((slide) => (slide + delta + slides.length) % slides.length);
  const slide = slides[active % slides.length];
  const picture = <picture>
    <source media="(max-width: 767px)" srcSet={asset(slide.mobile)} />
    <Image alt={slide.alt} className={styles.heroImage} fill priority sizes="100vw" src={asset(slide.desktop)} />
  </picture>;

  return (
    <section aria-label={locale.isArabic ? "العروض المميزة" : "Featured offers"} className={styles.hero}>
      {slide.href ? <a className={styles.heroLink} href={locale.href(slide.href)}>{picture}</a> : picture}
      <button aria-label={locale.isArabic ? "الشريحة السابقة" : "Previous slide"} className={`${styles.heroArrow} ${styles.heroPrev}`} onClick={() => change(-1)} type="button">{locale.isArabic ? <ArrowRight size={21} /> : <ArrowLeft size={21} />}</button>
      <button aria-label={locale.isArabic ? "الشريحة التالية" : "Next slide"} className={`${styles.heroArrow} ${styles.heroNext}`} onClick={() => change(1)} type="button">{locale.isArabic ? <ArrowLeft size={21} /> : <ArrowRight size={21} />}</button>
      <div aria-label={locale.isArabic ? "اختيار العرض" : "Choose featured slide"} className={styles.heroDots} role="group">
        {slides.map((entry, index) => (
          <button aria-current={index === active ? "true" : undefined} aria-label={locale.isArabic ? `الشريحة ${index + 1}` : `Go to slide ${index + 1}`} className={index === active ? styles.activeDot : ""} key={entry.desktop} onClick={() => setActive(index)} type="button" />
        ))}
      </div>
    </section>
  );
}

function SectionHeading({ title, href, viewAll = "VIEW ALL" }: { title: string; href?: string; viewAll?: string }) {
  const locale = useStorefrontLocale();
  return (
    <div className={styles.sectionHeading}>
      <h2>{locale.t(title)}</h2>
      {href && <a href={locale.href(href)}>{locale.t(viewAll)}</a>}
    </div>
  );
}

export function ProductCard({ product, onAdd }: { product: Product; onAdd: (product: Product) => void }) {
  const locale = useStorefrontLocale();
  const store = useIfitStore();
  const saved = store.isWishlisted(product);
  return (
    <article className={styles.productCard}>
      <div className={styles.productPhoto}>
        <a href={locale.href(product.href)}>
          <Image alt={locale.productName(product)} fill sizes="(max-width: 767px) 208px, 250px" src={asset(product.image)} />
        </a>
        {product.discount && <span className={styles.discountBadge}>{product.discount}</span>}
        <button aria-label={locale.isArabic ? (saved ? "إزالة من المفضلة" : "إضافة إلى المفضلة") : (saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`)} className={`${styles.wishButton} ${saved ? styles.savedWish : ""}`} onClick={() => store.toggleWishlist(product)} type="button">
          <Heart fill={saved ? "currentColor" : "none"} size={19} strokeWidth={1.7} />
        </button>
      </div>
      <div className={styles.productDetails}>
        <p className={styles.productBrand}>{locale.brandName(product.brand)}</p>
        <h3><a href={locale.href(product.href)}>{locale.productName(product)}</a></h3>
        <p className={styles.productPrice}>{product.price}{product.oldPrice && <del>{product.oldPrice}</del>}</p>
        <p className={styles.inStock}>{locale.t("In stock")}</p>
        {product.variable ? (
          <a className={styles.productAction} href={locale.href(product.href)}>{locale.t("Select options")}</a>
        ) : (
          <button className={styles.productAction} onClick={() => onAdd(product)} type="button">{locale.t("Add to cart")}</button>
        )}
      </div>
    </article>
  );
}

function ProductShelf({
  title,
  products,
  href,
  onAdd,
  variant = "",
}: {
  title: string;
  products: Product[];
  href: string;
  onAdd: (product: Product) => void;
  variant?: string;
}) {
  const locale = useStorefrontLocale();
  const row = useRef<HTMLDivElement>(null);
  const slide = (direction: number) => row.current?.scrollBy({ left: locale.scrollDirection(direction) * Math.max(260, row.current.clientWidth * 0.78), behavior: "smooth" });
  return (
    <section className={`${styles.shelfSection} ${variant === "white" ? styles.whiteSection : ""}`}>
      <div className={styles.sectionInner}>
        <SectionHeading href={href} title={title} />
        <div className={styles.shelfWrap}>
          <div aria-label={`${title} products`} className={styles.productRow} ref={row}>
            {products.map((product) => <ProductCard key={product.name} onAdd={onAdd} product={product} />)}
          </div>
          <div className={styles.shelfArrows}>
            <button aria-label={locale.isArabic ? `السابق: ${locale.t(title)}` : `Previous ${title.toLowerCase()}`} onClick={() => slide(-1)} type="button"><ArrowLeft size={18} /></button>
            <button aria-label={locale.isArabic ? `التالي: ${locale.t(title)}` : `Next ${title.toLowerCase()}`} onClick={() => slide(1)} type="button"><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoryGrid() {
  const locale = useStorefrontLocale();
  return (
    <section className={`${styles.categorySection} ${styles.graySection}`} id="shop-by-category">
      <div className={styles.sectionInner}>
        <SectionHeading href={`${source}/product-category/`} title="SHOP BY CATEGORY" />
        <div className={styles.categoryGrid}>
          {categories.map((category, index) => (
            <a className={styles.categoryCard} href={locale.href(category.href)} key={category.label}>
              <span className={styles.categoryPhoto}>
                <picture className={styles.categoryPicture}>
                  <source media="(max-width: 767px)" srcSet={asset(locale.isArabic ? category.image : category.mobile)} />
                  <Image alt="" fill sizes="(max-width: 767px) 45vw, 320px" src={asset(category.image)} />
                </picture>
              </span>
              <strong>{locale.isArabic ? categoryLabels[index] : category.label}</strong>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewShelf() {
  const locale = useStorefrontLocale();
  const row = useRef<HTMLDivElement>(null);
  const slide = (direction: number) => row.current?.scrollBy({ left: locale.scrollDirection(direction) * Math.max(320, row.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section className={`${styles.reviewSection} ${styles.graySection}`}>
      <div className={styles.sectionInner}>
        <div className={styles.reviewHeading}>
          <div><h2>{locale.t("CUSTOMER REVIEWS")}</h2><p><strong>4.9</strong><span>{locale.t("out of 5 · 240+ reviews")}</span></p></div>
          <div className={styles.reviewArrows}>
            <button aria-label="Previous reviews" onClick={() => slide(-1)} type="button"><ArrowLeft size={17} /></button>
            <button aria-label="Next reviews" onClick={() => slide(1)} type="button"><ArrowRight size={17} /></button>
          </div>
        </div>
        <div aria-label="Customer reviews" className={styles.reviewRow} ref={row}>
          {reviews.map((review) => (
            <article className={styles.reviewCard} key={review.author}>
              <div aria-label="5 out of 5 stars" className={styles.stars}>★★★★★</div>
              <p dir={/[\u0600-\u06FF]/.test(review.text) ? "rtl" : "ltr"}>{review.text}</p>
              <strong>{review.author}</strong>
              <a href={locale.href(`${source}/shop/`)}>{review.product}</a>
              <span className={styles.verified}><Check size={12} /> {locale.t("Verified purchase")}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function PromotionalBanner() {
  const locale = useStorefrontLocale();
  return (
    <section className={styles.promoBanner}>
      <a href={locale.href(`${source}/brands/rule1/`)}>
        <picture>
          <source media="(max-width: 767px)" srcSet={asset(locale.isArabic ? "home-banner-rule1-new-arrivals-mobile-ar.webp" : "home-banner-rule1-new-arrivals-mobile-en.webp")} />
          <Image alt={locale.isArabic ? "منتجات رول ون الجديدة" : "Rule 1 new arrivals: Rule Your Game"} fill sizes="100vw" src={asset(locale.isArabic ? "home-banner-rule1-new-arrivals-desktop-ar.webp" : "home-banner-rule1-new-arrivals-desktop-en.webp")} />
        </picture>
      </a>
    </section>
  );
}

function GoalGrid() {
  const locale = useStorefrontLocale();
  return (
    <section className={`${styles.goalSection} ${styles.graySection}`}>
      <div className={styles.sectionInner}>
        <SectionHeading href={`${source}/shop/`} title="SHOP BY GOALS" />
        <div className={styles.goalGrid}>
          {goals.map((goal, index) => (
            <a className={styles.goalCard} href={locale.href(goal.href)} key={goal.label}>
              <span><Image alt="" fill sizes="(max-width: 767px) 45vw, 245px" src={asset(goal.image)} /></span>
              <strong>{locale.isArabic ? goalLabels[index] : goal.label}</strong>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function AthleteShelf() {
  const locale = useStorefrontLocale();
  const row = useRef<HTMLDivElement>(null);
  const slide = (direction: number) => row.current?.scrollBy({ left: locale.scrollDirection(direction) * Math.max(250, row.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section className={styles.athleteSection}>
      <div className={styles.sectionInner}>
        <SectionHeading href={`${source}/athletic/`} title="OUR ATHLETES" />
        <div className={styles.athleteWrap}>
          <div aria-label="iFIT athletes" className={styles.athleteRow} ref={row}>
            {athletes.map((athlete, index) => (
              <a className={styles.athleteCard} href={locale.href(`${source}/athletic/${athlete.slug}/`)} key={athlete.name}>
                <span><Image alt={athlete.name} fill sizes="230px" src={asset(athlete.image)} /></span>
                <strong>{locale.isArabic ? athleteLabels[index] ?? athlete.name : athlete.name}</strong>
              </a>
            ))}
          </div>
          <div className={styles.shelfArrows}>
            <button aria-label="Previous athletes" onClick={() => slide(-1)} type="button"><ArrowLeft size={18} /></button>
            <button aria-label="Next athletes" onClick={() => slide(1)} type="button"><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function BrandShelf() {
  const locale = useStorefrontLocale();
  const row = useRef<HTMLDivElement>(null);
  const slide = (direction: number) => row.current?.scrollBy({ left: locale.scrollDirection(direction) * Math.max(220, row.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <section className={styles.brandSection}>
      <div className={styles.sectionInner}>
        <SectionHeading href={`${source}/brands/`} title="SHOP BY BRAND" />
        <div className={styles.brandWrap}>
          <div aria-label="Shop by brand" className={styles.brandRow} ref={row}>
            {brands.map((brand) => (
              <a className={styles.brandCard} href={locale.href(`${source}/brands/${brand.slug}/`)} key={brand.name}>
                <Image alt={brand.name} height={104} src={asset(brand.image)} width={128} />
                <strong>{locale.brandName(brand.name)}</strong>
              </a>
            ))}
          </div>
          <div className={styles.shelfArrows}>
            <button aria-label="Previous brands" onClick={() => slide(-1)} type="button"><ArrowLeft size={18} /></button>
            <button aria-label="Next brands" onClick={() => slide(1)} type="button"><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ArticleShelf() {
  const locale = useStorefrontLocale();
  const row = useRef<HTMLDivElement>(null);
  const slide = (direction: number) => row.current?.scrollBy({ left: locale.scrollDirection(direction) * Math.max(300, row.current.clientWidth * 0.78), behavior: "smooth" });
  return (
    <section className={styles.articleSection}>
      <div className={styles.sectionInner}>
        <SectionHeading href={`${source}/blog/`} title="LATEST ARTICLES" />
        <div className={styles.articleWrap}>
          <div aria-label="Latest articles" className={styles.articleRow} ref={row}>
            {articles.map((article, index) => (
              <article className={styles.articleCard} key={article.title}>
                <a className={styles.articlePhoto} href={locale.href(article.href)}><Image alt="" fill sizes="300px" src={asset(article.image)} /></a>
                <h3><a href={locale.href(article.href)}>{locale.isArabic ? arabicArticles[index] ?? article.title : article.title}</a></h3>
                <p>{locale.isArabic ? arabicArticleExcerpts[index] ?? article.excerpt : article.excerpt}</p>
                <a className={styles.readArticle} href={locale.href(article.href)}>{locale.t("Read the article")} {locale.isArabic ? <ArrowLeft size={15} /> : <ArrowRight size={15} />}</a>
              </article>
            ))}
          </div>
          <div className={styles.shelfArrows}>
            <button aria-label="Previous articles" onClick={() => slide(-1)} type="button"><ArrowLeft size={18} /></button>
            <button aria-label="Next articles" onClick={() => slide(1)} type="button"><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function StoreFooter() {
  const locale = useStorefrontLocale();
  const [subscribed, setSubscribed] = useState(false);
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubscribed(true);
  };
  const footerGroups = [
    { title: "Shop", links: [["Shop", `${source}/shop/`], ["Supplements", `${source}/product-category/sport-supplement/`], ["Vitamins", `${source}/product-category/vitamins/`], ["Health", `${source}/product-category/health/`], ["Beauty", `${source}/product-category/beauty/`], ["Sportswear & Accessories", `${source}/product-category/accessories/`]] },
    { title: "Company", links: [["About us", `${source}/about/`], ["iFIT Promise", `${source}/ifit-promise/`], ["Blog", `${source}/blog/`], ["Contact us", `${source}/contact-us/`]] },
    { title: "Customer care", links: [["My Account", `${source}/my-account/`], ["Wishlist", `${source}/wishlist/`], ["FAQs", `${source}/faqs/`], ["Cart", `${source}/cart/`]] },
    { title: "Legal", links: [["Privacy Policy", `${source}/privacy-policy/`], ["Return & Exchange Policy", `${source}/return-exchange-policy/`], ["Shipping Policy", `${source}/shipping-policy/`], ["Terms & Conditions", `${source}/terms-conditions/`]] },
  ];
  const features = [
    { title: "100% Original", text: "Sourced directly from brands or their authorized distributors.", icon: <BadgePercent size={34} strokeWidth={1.8} /> },
    { title: "Fast delivery", text: "1 to 2 business days in Cairo, Giza and Alexandria.", icon: <Truck size={34} strokeWidth={1.8} /> },
    { title: "Cash on delivery", text: "Pay the courier in cash when your order arrives.", icon: <CreditCard size={34} strokeWidth={1.8} /> },
    { title: "Customer service", text: "Saturday to Thursday, 9:00 AM to 10:00 PM.", icon: <Headset size={34} strokeWidth={1.8} /> },
  ];

  return (
    <footer className={styles.footer}>
      <div className={styles.footerFeatures}>
        <div className={styles.footerInner}>
          {features.map((feature) => (
            <div className={styles.featureItem} key={feature.title}>
              <span>{feature.icon}</span><div><h3>{locale.t(feature.title)}</h3><p>{locale.t(feature.text)}</p></div>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.footerMain}>
        <div className={styles.footerAbout}>
          <Link aria-label="NUTRIOM" href={locale.href("/")}><Image alt="NUTRIOM" height={94} src={asset("nutriom-logo.png")} width={420} /></Link>
          <p>{locale.isArabic ? "في آي فِت مصر نؤمن بأن اللياقة الحقيقية هي أساس حياة أفضل. نوفر مكملات رياضية وفيتامينات أصلية من علامات تجارية موثوقة، مع توصيل سريع وخدمة عملاء تساعدكم على اختيار المنتج المناسب." : "At iFit Egypt, we believe that true fitness is the foundation of a better life. In a world full of complex choices, we stand as your dedicated partner in health, providing the authentic nutrition and expert guidance you need to thrive, not just in the gym, but in your daily life."}</p>
        </div>
        <div className={styles.newsletter}>
          <h2>{locale.t("Join our newsletter")}</h2>
          <p>{locale.t("Offers and new arrivals, straight to your inbox.")}</p>
          <form onSubmit={onSubmit}>
            <label className={styles.visuallyHidden} htmlFor="newsletter-email">{locale.t("Your email address")}</label>
            <input disabled={subscribed} id="newsletter-email" name="email" placeholder={locale.t("Your email address")} required type="email" />
            <button disabled={subscribed} type="submit">{locale.t(subscribed ? "Subscribed" : "Subscribe")}</button>
          </form>
          {subscribed && <p aria-live="polite" className={styles.successMessage}>{locale.t("Thank you for subscribing.")}</p>}
        </div>
      </div>
      <div className={styles.footerLinks}>
        {footerGroups.map((group) => (
          <div key={group.title}>
            <h3>{locale.t(group.title)}</h3>
            <ul>{group.links.map(([label, href]) => <li key={label}><a href={locale.href(href)}>{locale.t(label)}</a></li>)}</ul>
          </div>
        ))}
        <div className={styles.footerSocial}>
          <h3>{locale.t("Follow us")}</h3>
          <div>
            <a aria-label="Facebook" href="https://www.facebook.com/Ifit.Egypt"><span>f</span></a>
            <a aria-label="Instagram" href="https://www.instagram.com/ifit.eg/"><span>◎</span></a>
            <a aria-label="TikTok" href="https://www.tiktok.com/@ifit.eg"><span>♪</span></a>
            <a aria-label="YouTube" href="https://www.youtube.com/@ifit-eg2303"><span>▶</span></a>
          </div>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <a className={styles.arabicLink} data-language-switch="true" href={locale.switchHref}>{locale.isArabic ? "🇬🇧 English" : "🇪🇬 العربية"}</a>
        <div className={styles.paymentMethods}><span>{locale.t("PAYMENT METHOD")}</span><strong>{locale.t("Cash on delivery only")}</strong></div>
        <p>{locale.isArabic ? "© 2023 - 2026 | iFIT مصر | جميع الحقوق محفوظة" : "© 2023 - 2026 | iFIT Egypt | All rights reserved"}</p>
      </div>
    </footer>
  );
}

export function IfitFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isArabic = pathname.startsWith("/ar/") || pathname === "/ar";
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartLines, setCartLines] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<FeaturedProductShelves | null>(null);
  const [cartBackendReady, setCartBackendReady] = useState(false);
  const [storageLoaded, setStorageLoaded] = useState(false);
  const cartCount = cartLines.reduce((total, line) => total + line.quantity, 0);

  useEffect(() => {
    document.documentElement.lang = isArabic ? "ar" : "en";
    document.documentElement.dir = isArabic ? "rtl" : "ltr";
  }, [isArabic]);

  const handleLocalizedNavigation = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!isArabic || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest("a");
    const href = anchor?.getAttribute("href");
    if (!anchor || !href || anchor.dataset.languageSwitch === "true" || !href.startsWith("/") || href.startsWith("//") || href.startsWith("/ar/")) return;
    event.preventDefault();
    router.push(href === "/" ? "/ar/" : `/ar${href}`);
  };

  useEffect(() => {
    let cancelled = false;
    const loadStorefrontState = async () => {
      let localCart: CartLine[] = [];
      let localWishlist: Product[] = [];
      try {
        const savedCart: unknown = JSON.parse(localStorage.getItem("ifit-cart-v1") || "[]");
        const savedWishlist: unknown = JSON.parse(localStorage.getItem("ifit-wishlist-v1") || "[]");
        if (Array.isArray(savedCart)) localCart = savedCart.filter(isCartLine);
        if (Array.isArray(savedWishlist)) localWishlist = savedWishlist.filter(isProduct);
      } catch {
        localCart = [];
        localWishlist = [];
      }

      if (!cancelled) {
        setCartLines(localCart);
        setWishlist(localWishlist);
      }

      try {
        const [catalogResponse, cartResponse] = await Promise.all([
          fetch("/api/products?featured=1", { cache: "no-store" }),
          fetch("/api/cart", { cache: "no-store" }),
        ]);

        if (catalogResponse.ok) {
          const payload: unknown = await catalogResponse.json();
          if (payload && typeof payload === "object" && isFeaturedProductShelves((payload as Record<string, unknown>).featured) && !cancelled) {
            setFeaturedProducts((payload as { featured: FeaturedProductShelves }).featured);
          }
        }

        if (cartResponse.ok) {
          let payload: unknown = await cartResponse.json();
          if (isCartSnapshot(payload) && payload.items.length === 0 && localCart.length > 0) {
            for (const line of localCart) {
              await fetch("/api/cart/items", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slug: productSlug(line.product), quantity: line.quantity }),
              });
            }
            const refreshed = await fetch("/api/cart", { cache: "no-store" });
            if (refreshed.ok) payload = await refreshed.json();
          }

          if (isCartSnapshot(payload) && !cancelled) {
            setCartLines(mergeRemoteCart(payload.items, localCart));
            setCartBackendReady(true);
          }
        }
      } catch {
        // Keep the local cart available when the database has not been configured.
      }

      if (!cancelled) setStorageLoaded(true);
    };

    void loadStorefrontState();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!storageLoaded) return;
    localStorage.setItem("ifit-cart-v1", JSON.stringify(cartLines));
    localStorage.setItem("ifit-wishlist-v1", JSON.stringify(wishlist));
  }, [cartLines, wishlist, storageLoaded]);

  const addToCart = async (product: Product) => {
    if (cartBackendReady) {
      try {
        const response = await fetch("/api/cart/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: productSlug(product) }),
        });
        if (response.ok) {
          const payload: unknown = await response.json();
          if (isCartSnapshot(payload)) {
            setCartLines((current) => mergeRemoteCart(payload.items, current));
            return;
          }
        } else if (response.status === 503) {
          setCartBackendReady(false);
        }
      } catch {
        setCartBackendReady(false);
      }
    }

    setCartLines((current) => {
      const existing = current.find((line) => line.product.name === product.name);
      if (existing) return current.map((line) => line.product.name === product.name ? { ...line, quantity: Math.min(line.quantity + 1, 99) } : line);
      return [...current, { product, quantity: 1 }];
    });
  };

  const removeFromCart = async (product: Product) => {
    const slug = productSlug(product);
    if (cartBackendReady) {
      try {
        const response = await fetch(`/api/cart/items/${encodeURIComponent(slug)}`, { method: "DELETE" });
        if (response.ok) {
          const payload: unknown = await response.json();
          if (isCartSnapshot(payload)) {
            setCartLines(payload.items);
            return;
          }
        } else if (response.status === 503) {
          setCartBackendReady(false);
        }
      } catch {
        setCartBackendReady(false);
      }
    }
    setCartLines((current) => current.filter((line) => productSlug(line.product) !== slug));
  };

  const clearCart = () => setCartLines([]);

  const toggleWishlist = (product: Product) => {
    setWishlist((current) => current.some((item) => item.href === product.href)
      ? current.filter((item) => item.href !== product.href)
      : [...current, product]);
  };

  const store: IfitStore = {
    cartLines,
    wishlist,
    featuredProducts,
    addToCart,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted: (product) => wishlist.some((item) => item.href === product.href),
  };

  return (
    <IfitStoreContext.Provider value={store}>
      <div className={styles.site} dir={isArabic ? "rtl" : "ltr"} lang={isArabic ? "ar" : "en"} onClickCapture={handleLocalizedNavigation}>
        <SiteHeader count={cartCount} onOpenCart={() => setCartOpen(true)} onOpenMenu={() => setMenuOpen(true)} />
        {children}
        <StoreFooter />
        {isArabic
          ? <Link aria-label="تحتاج إلى مساعدة؟ تواصل مع iFIT مصر" className={styles.helpBubble} href="/ar/contact-us/"><span>تحتاج مساعدة؟</span><b>☎</b></Link>
          : <a aria-label="Need help? Contact iFIT Egypt" className={styles.helpBubble} href={`${source}/contact-us/`}><span>Need help?</span><b>☎</b></a>}
        {menuOpen && <MobileDrawer onClose={() => setMenuOpen(false)} />}
        {cartOpen && <CartDrawer lines={cartLines} onClose={() => setCartOpen(false)} />}
      </div>
    </IfitStoreContext.Provider>
  );
}

function HomeContent() {
  const { addToCart, featuredProducts } = useIfitStore();
  return (
    <main>
      <HeroSlider />
      <ProductShelf href={`${source}/bundles/`} onAdd={addToCart} products={featuredProducts?.bundles ?? bundles} title="BUNDLES" />
      <ProductShelf href={`${source}/shop/`} onAdd={addToCart} products={featuredProducts?.bestSellers ?? bestSellers} title="BEST SELLERS" variant="white" />
      <CategoryGrid />
      <ReviewShelf />
      <PromotionalBanner />
      <ProductShelf href={`${source}/shop/`} onAdd={addToCart} products={featuredProducts?.newArrivals ?? newArrivals} title="NEW ARRIVALS" variant="white" />
      <GoalGrid />
      <AthleteShelf />
      <BrandShelf />
      <ArticleShelf />
    </main>
  );
}

export function IfitHome() {
  return <HomeContent />;
}
