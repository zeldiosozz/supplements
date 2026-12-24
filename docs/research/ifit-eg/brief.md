# iFIT Egypt homepage research

## Route map

- The explicit source-to-local path list is in [`route-map.json`](./route-map.json). Each source pathname is preserved locally; the map contains 382 unique English and Arabic routes, including 89 brand detail pages in each locale.
- `/` → homepage (`src/app/page.tsx`, implemented by `ifit-home.tsx`).
- All other listed paths use the catch-all route in `src/app/[...slug]/page.tsx` and the page-family templates in `ifit-routes.tsx`.
- Shared templates cover product details, product-category and brand archives, athlete profiles, article pages, FAQ/contact/account/cart/wishlist pages, and informational/legal pages.

## Reference geometry and style

- Desktop observation: 1440 × 900 CSS pixels, document width 1425 px and height about 6749 px. The 15 px difference is the browser scrollbar.
- Mobile observation: 390 × 844 viewport, page width 375 px and height about 7615 px.
- Type: Cairo, 16 px / 24 px body; section titles Cairo bold at 24 px / 36 px desktop and about 20 px mobile. Text #444; navigation and footer #222; section gray #f2f2f2; white cards; gold details around #e4b347.
- Desktop header: black announcement ticker ~40 px, white logo/search/tools row ~97 px, dark navigation ~60 px. Desktop hero begins at y≈199 and is 394 px tall (source art 1880 × 520). Mobile announcement bar ~40 px, sticky header ~70 px, hero begins around y≈109 and uses portrait/compact art around 375 × 250.
- Content uses a centered ~1340 px desktop rail with ~42 px gutters at 1440 px. Product shelves are horizontal carousels; categories and goals become two-column grids on mobile. Header remains sticky after scrolling; the announcement strip scrolls away.

## Homepage section order

1. Seven-slide promotional hero.
2. Bundles (3 cards).
3. Best sellers (10 cards).
4. Shop by category (Supplements, Vitamins, Health, Beauty).
5. Customer reviews (4.9 / 240+ reviews).
6. Rule 1 promotional banner.
7. New arrivals (10 cards).
8. Shop by goals (11 image categories).
9. Our athletes (11 source entries; the first seven loaded portraits are included locally).
10. Shop by brand (16 brands).
11. Latest articles (6 cards).
12. Store benefits, newsletter, shop/company/customer/legal links, social links, payment methods, copyright.

## Arabic homepage comparison

- Reference: `https://ifit-eg.com/ar/`. At a 1280 × 720 desktop viewport, the document width is 1265 px; the announcement ticker is 42 px tall, the logo/search/tools masthead 119 px, the dark navigation 60 px, and the hero slider about 350 px. At a 390 × 844 mobile viewport, the content width is 375 px, the masthead is 70 px, and the hero is 250 px tall.
- The Arabic page uses eight time-rotating hero slides with separate mobile artwork. Those desktop/mobile banners and the Rule 1 promotional banner are now local assets, recorded in `asset-map.json`.
- Arabic section order: bundles, best sellers, category tiles, customer reviews, Rule 1 banner, new arrivals, shop by goal, athletes, brands, articles, store benefits, newsletter, and Arabic footer links.
- Product, review, athlete, brand, and article shelves scroll horizontally on mobile. Product cards are about 220 px wide at the 375 px content width. The announcement ticker scrolls away while the masthead/navigation stays sticky.
- The local Arabic homepage now uses the same section order, RTL composition, hero proportions, mobile product-shelf behavior, and bilingual route links. Some deep route bodies still use shared English page-family copy as documented below.

## Interactions observed

- The desktop category navigation opens dropdowns on hover/focus; the mobile menu opens a left drawer with expandable category groups and utility/social links.
- The hero has seven dot controls and side arrows on desktop, rotates over time, and changes to mobile-specific banners at narrow widths.
- Product, review, athlete, brand, and article shelves are horizontally swipeable/scrollable with previous/next controls where present.
- Search and cart open from the header. A floating help/WhatsApp control stays near the lower-right corner. Newsletter has an email field and Subscribe action.
- Product/category/article links have local route destinations as documented below.

## Route implementation and remaining scope

- Internal iFIT links now use local paths. The 89 source brand entries have local destinations. Brand logos already in the original homepage asset set are reused; other brand-index tiles use initials because the source logo bundle did not complete.
- Archive routes reuse layouts. Product detail routes reuse a product template; 30 products linked directly from the homepage/reviews have local entries. Other product slugs render the same template with generic details. Category archives show the local product set rather than the full live catalog.
- Cart and wishlist state persist in local browser storage. There is no live inventory, checkout, payment, order submission, or customer account backend. Login and contact forms display local demo feedback and do not transmit data. Newsletter signup is also a local confirmation only.
- `/ar/` opens a local Arabic homepage with a translated header, navigation, product/category shelves, footer, and right-to-left layout. Arabic-prefixed versions of the mapped page routes keep navigation on the local Arabic storefront; deeper shared templates retain English product/article copy where translated source copy is not bundled. Social networks and WhatsApp remain external destinations.

## Assets

`asset-map.json` records the observed source URL and local path for all downloaded page images and both Cairo font files. All are stored under `public/sites/ifit-eg/assets/`.
