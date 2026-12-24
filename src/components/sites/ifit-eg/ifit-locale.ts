"use client";

import { usePathname } from "next/navigation";
import { arabicBrandLabels, arabicBrands, arabicProducts } from "./ifit-localized-content";
import type { Product } from "@/features/catalog/fixtures";

const labels: Record<string, string> = {
  Home: "الرئيسية", Offers: "العروض", "On Sale": "التخفيضات", Bundles: "الباقات",
  Supplements: "المكملات الرياضية", "Protein Powders": "مساحيق البروتين",
  "Aminos & Creatine": "الأحماض الأمينية والكرياتين", "Weight Loss": "إنقاص الوزن",
  "Pre-workouts": "مكملات ما قبل التمرين", "Testosterone Boosters": "معززات التستوستيرون",
  "Electrolytes & Hydration": "الإلكتروليت والترطيب", Vitamins: "الفيتامينات",
  "Essential Vitamins": "الفيتامينات الأساسية", Multivitamins: "الفيتامينات المتعددة",
  Minerals: "المعادن", "Bone & Joint": "العظام والمفاصل", "Fish Oil & Omegas": "زيت السمك والأوميغا",
  "Other Vitamins": "فيتامينات أخرى", Health: "الصحة", "Immunity Support": "دعم المناعة",
  "Healthy Lifestyle": "أسلوب حياة صحي", Beauty: "الجمال", Biotin: "بيوتين", Collagen: "كولاجين",
  "Hair, Skin & Nails": "الشعر والبشرة والأظافر", "Face Care": "العناية بالوجه", "Skin Care": "العناية بالبشرة",
  "Sportswear & Accessories": "إكسسوارات رياضية", Apparel: "الملابس", Bags: "الحقائب",
  "Shakers & Bottles": "الشيكر والزجاجات", "Lifting Straps & Wraps": "أحزمة الرفع",
  Brands: "العلامات التجارية", Athletes: "الرياضيون", Wishlist: "المفضلة", FAQs: "الأسئلة الشائعة",
  Contact: "اتصل بنا", "My Account": "حسابي", "Useful links": "روابط مفيدة", "Follow us": "تابعنا",
  "VIEW ALL": "شاهد الجميع", BUNDLES: "الباقات", "BEST SELLERS": "الأكثر مبيعًا",
  "SHOP BY CATEGORY": "تسوق حسب الفئة", "NEW ARRIVALS": "وصل حديثًا", "SHOP BY GOALS": "تسوق حسب الهدف",
  "OUR ATHLETES": "رياضيونا", "SHOP BY BRAND": "تسوق حسب الماركة", "LATEST ARTICLES": "أحدث المقالات",
  "In stock": "متوفر", "Select options": "تحديد الخيارات", "Add to cart": "أضف إلى السلة",
  "Read the article": "اقرأ المقال", "Search products...": "البحث عن منتجات…",
  "CUSTOMER REVIEWS": "آراء العملاء", "out of 5 · 240+ reviews": "من 5 · أكثر من 240 تقييمًا",
  "Verified purchase": "شراء موثّق", Shop: "تسوق", "About us": "من نحن", "iFIT Promise": "وعد iFIT",
  Blog: "المدونة", "Contact us": "اتصل بنا", "Customer care": "خدمة العملاء", Cart: "السلة",
  Legal: "السياسات القانونية", "Privacy Policy": "سياسة الخصوصية",
  "Return & Exchange Policy": "سياسة الإرجاع والاستبدال", "Shipping Policy": "سياسة الشحن",
  "Terms & Conditions": "الشروط والأحكام", "100% Original": "أصلي 100%",
  "Sourced directly from brands or their authorized distributors.": "منتجات من العلامات التجارية أو موزعيها المعتمدين.",
  "Fast delivery": "توصيل سريع", "1 to 2 business days in Cairo, Giza and Alexandria.": "من يوم إلى يومين عمل داخل القاهرة والجيزة والإسكندرية.",
  "Cash on delivery": "الدفع عند الاستلام", "Pay the courier in cash when your order arrives.": "الدفع نقدًا لمندوب التوصيل عند وصول طلبك.",
  "Customer service": "خدمة العملاء", "Saturday to Thursday, 9:00 AM to 10:00 PM.": "من السبت إلى الخميس، من 9 صباحًا إلى 10 مساءً.",
  "Join our newsletter": "اشترك في نشرتنا البريدية", "Offers and new arrivals, straight to your inbox.": "العروض والمنتجات الجديدة تصلك مباشرة على بريدك.",
  "Your email address": "بريدك الإلكتروني", Subscribe: "اشترك", Subscribed: "تم الاشتراك",
  "Thank you for subscribing.": "شكرًا لاشتراكك.", "PAYMENT METHOD": "طريقة الدفع", "Cash on delivery only": "الدفع النقدي عند الاستلام فقط",
  "Need help?": "تحتاج مساعدة؟", Menu: "القائمة",
  "100% ORIGINAL": "أصلي 100%", "ONLY FROM AUTHORIZED BRANDS AND DISTRIBUTORS": "من العلامات التجارية والموزعين المعتمدين فقط",
  "STORED RIGHT": "تخزين صحيح", "TEMPERATURE AND HUMIDITY CONTROLLED, TO MEDICINE STORAGE STANDARDS": "حرارة ورطوبة مضبوطة وفق معايير تخزين الأدوية",
  "NEW IN": "وصل حديثًا", "DISCOVER OUR BEAUTY SECTION, NOW ON IFIT": "اكتشف قسم العناية والجمال من iFIT",
  "CASH ON DELIVERY": "الدفع عند الاستلام", "PAY IN CASH WHEN YOUR ORDER ARRIVES": "ادفع نقدًا عند وصول طلبك",
};

export function useStorefrontLocale() {
  const pathname = usePathname();
  const isArabic = pathname === "/ar" || pathname.startsWith("/ar/");
  const t = (value: string) => isArabic ? labels[value] ?? arabicBrandLabels[value] ?? value : value;
  const href = (path: string) => isArabic && path.startsWith("/") && !path.startsWith("/ar/") && path !== "/ar"
    ? path === "/" ? "/ar/" : `/ar${path}`
    : path;
  const switchHref = isArabic
    ? pathname.replace(/^\/ar(?=\/|$)/, "") || "/"
    : pathname === "/" ? "/ar/" : `/ar${pathname}`;
  const productName = (product: Product) => isArabic ? arabicProducts[product.href] ?? product.name : product.name;
  const brandName = (name: string) => isArabic ? arabicBrands[name] ?? arabicBrandLabels[name] ?? name : name;
  const scrollDirection = (direction: number) => isArabic ? -direction : direction;
  return { isArabic, t, href, switchHref, productName, brandName, scrollDirection };
}
