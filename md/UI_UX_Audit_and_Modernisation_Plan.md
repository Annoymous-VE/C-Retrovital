# Retrovital — UI/UX Audit & Modernisation Plan

**Project:** Retrovital (Prospective UK Community Interest Company)  
**Scope Reviewed:** `frontend/index.html`, `frontend/src/styles/globals.css`, `frontend/src/app/router.tsx`, layout/common components, and all feature pages  
**Prepared:** 3 December 2026

---

## 1. Critical Functional & UX Blockers

1. **Unregistered Core Routes (`frontend/src/app/router.tsx`)**
   - `ResourcesPage.tsx` (`/resources`), `CartPage.tsx` (`/cart`), `CheckoutSuccessPage.tsx` (`/checkout/success`), and `CheckoutCancelledPage.tsx` (`/checkout/cancelled`) exist in `frontend/src/features/` but are not registered in `AppRouter`.
   - `Sidebar.tsx` omits **Membership** and **Free Resources**, and `Footer.tsx` omits **Free Resources & Crisis Links**.
2. **Regional Payment Mismatch & Bypassed GDPR/Stripe Flow**
   - `CartDrawer.tsx`, `MembershipPage.tsx`, and `AccountPage.tsx` display **UPI**, **NetBanking**, **HDFC Bank**, **ICICI Bank**, **State Bank of India**, and **Axis Bank** inside a UK GBP (`£1.99` / `£4.99`) storefront.
   - `CartDrawer.tsx` simulates payment locally via `setTimeout` (`Payment Confirmed (Demo)`) instead of routing users to `/cart` (`CartPage.tsx`), bypassing **Name**, **Email**, **Segment**, **UK Postcode**, **GDPR consent**, **UTM/affiliate attribution**, and real **Stripe/PayPal** checkout.
3. **One-Time vs. Recurring Billing Ambiguity (`CartDrawer.tsx`, `CartPage.tsx`)**
   - Mixed baskets (£1.99 e-books + £4.99/month membership) combine totals into a single `Subtotal` / `Total Bill` figure without separating **"Due today (one-time)"** from **"Recurring (£4.99/month)"**.
4. **Placeholder Social-Network Chrome (`ArticleDetailPage.tsx`)**
   - Includes a local-only `Follow` button, hardcoded `24` claps, and a static non-interactive `6` comment icon (`💬 6`), conflicting with Retrovital's editorial non-community scope.
5. **Hidden Desktop Navigation (`Header.tsx`)**
   - On desktop viewports, all primary sections (`Store`, `Membership`, `Awareness Hub`, `Free Resources`) are hidden behind the hamburger toggle, adding unnecessary friction on initial landing.

---

## 2. WCAG 2.1 AA, Accessibility & Low-Data Audit

| Area | File & Location | Finding & Recommended Fix |
| :--- | :--- | :--- |
| **Colour Contrast Failures** | `frontend/src/features/home/pages/HomePage.tsx:106`<br>`frontend/src/styles/globals.css:8-9` | `text-[#D6B979]` (`community.`) on ivory `#F5F0E6` has ~1.55:1 contrast (fails WCAG AA). Terracotta `#D77D61` with white text (`bg-[#D77D61] text-white`) across CTAs and badges is ~3.05:1 (fails 4.5:1 AA). Darken primary terracotta CTAs to `#B54E33` (≥4.8:1 with white) and restrict `#D6B979` to `#183B3A` dark backgrounds or borders. |
| **Low-Opacity Muted Text** | `Header.tsx:67-82`<br>`AwarenessHubPage.tsx:166`<br>`ArticleDetailPage.tsx:151` | `#343A38` at `/55`, `/60`, `/65`, and `/70` opacity drops below 4.5:1 on `#F5F0E6`/`#FFFFFF`. Standardise muted text to `#4E5653` (≥6.0:1 contrast). |
| **Drawer Focus & Scroll Lock** | `Layout.tsx:36-54`<br>`CartDrawer.tsx:41-59` | Drawers lack keyboard focus trapping, focus restoration on close, and background scroll locking (`inert` / `overflow-hidden`). `Sidebar` overlay also lacks `role="dialog"`, `aria-modal="true"`, and `overscroll-contain`. Replace the raw `✕` character in `CartDrawer.tsx` with an accessible SVG close icon. |
| **Tablist Keyboard Handling** | `AwarenessHubPage.tsx:66-99`<br>`AccountPage.tsx:155-178`<br>`AdminPage.tsx:77-94` | `role="tablist"` / `role="tab"` controls lack `ArrowLeft` / `ArrowRight` keyboard navigation and `aria-controls` associations. Add full WAI-ARIA tab keyboard handlers or convert navigation filters to semantic `<nav>` / `<Link>` controls. |
| **Select & Form Hardening** | `StorePage.tsx:188-235`<br>`CartPage.tsx:210-221` | Set explicit `bg-white text-[#1F2624]` on native `<select>` controls for Windows dark-mode compatibility. Add inline UK postcode format feedback and `aria-live="polite"` announcements for cart and form state changes. |
| **Mobile-First Low-Data** | `HomePage.tsx:47-140`<br>`Header.tsx:61`<br>`frontend/index.html:10-13` | External `w=900` Unsplash JPEGs inflate mobile payload, and search is hidden below `sm:` (`hidden sm:flex`). Use responsive `srcset` (`w=400, 720` + `fm=webp&q=70`) or self-hosted WebP/SVG assets, expose search on mobile Store/drawer, and apply `React.lazy` route splitting. |

---

## 3. Page-by-Page Design & UX Improvements

### Global Shell (`Header`, `Sidebar`, `Footer`)
- **UK Crisis Support Strip:** Add a calm, permanent utility bar or footer callout (`"Need urgent support? Free 24/7 UK helplines →"` linking to `/resources#crisis`) so support links are always one tap away.
- **Visible Desktop Navigation:** Display `Store`, `Membership`, `Awareness Hub`, and `Free Resources` directly in the desktop header (`md+`), reserving the slide-over drawer for mobile viewports.
- **4-Column UK CIC Footer:** Organise into **Brand & CIC Mission**, **Explore** (including Free Resources), **Support & Crisis Links**, and **Legal & Privacy** (GDPR, Terms, Refunds).

### Home Page (`HomePage.tsx`)
- **Grounded Editorial Hero:** Remove the distracting bouncing `£1.99` card (`animate-float-slow`). Use a clean split hero with an eyebrow (`"UK Social-Impact Publishing"`), high-contrast headline, and three clear paths: **Explore £1.99 E-Books**, **Free Resources**, and **Join for £4.99/mo**.
- **3-Pillar Bento Grid:** Replace the auto-sliding `4500ms` carousel with a static 3-pillar layout (`Mental Health`, `Education`, `Community`) that is immediately scannable and accessible.
- **Transparent Impact Band:** Add a concise `"How Your Purchase Helps"` section using honest, non-quantified mission copy today, structured to plug in `"Buy One, Fund One"` progress counters later.

### Storefront & E-Book Detail (`StorePage.tsx`, `EbookDetailPage.tsx`)
- **Streamlined Filters:** Surface mobile search above the grid and simplify secondary filters (`Price Range` is redundant while all launch titles are `£1.99`).
- **Richer Product Cards:** Show 2-line titles (`line-clamp-2`) instead of 1-line truncation, reading/page metadata, a clear `£1.99` badge, and instant `"Added ✓"` cart feedback.
- **Product Detail Trust:** Display digital format (`PDF / EPUB`), file size, topic badge, and instant download steps inside `My Account`.

### Membership & Member Area (`MembershipPage.tsx`, `MemberAreaPage.tsx`)
- **Unified Checkout Path:** Remove `UPI / NetBanking / Card` buttons and the direct `/membership/subscribe` bypass; route membership sign-ups through `/cart` (Stripe/PayPal checkout) so GDPR consent, postcode capture, and webhook verification always execute.
- **Member Library Polish:** Display file format/size indicators for low-data readers and release-date countdown pills on early-access e-books.

### Awareness Hub & Article Reader (`AwarenessHubPage.tsx`, `ArticleDetailPage.tsx`)
- **Focused Editorial Reading:** Remove `Follow`, `👏 24`, and `💬 6`. Replace with **Share Link**, **Bookmark**, and a **Reading Comfort Bar** (text size toggle + `"Low-data / Hide images"` toggle).
- **Supportive Cross-Links:** End each article with a relevant **Free Resource download** and a discreet **UK Crisis Support card**.

### Free Resources & Crisis Hub (`ResourcesPage.tsx`)
- **Discoverability & Filtering:** Register `/resources` in `router.tsx`, add topic filter pills (`All`, `Mental Health`, `Education`, `Community`), and display file sizes (e.g., `PDF · 240 KB · Free, no sign-up`).
- **Actionable Crisis Cards:** Present Samaritans (`tel:116123`), Shout (`85258`), and NHS Mental Health Services as clear, accessible action cards.

### Cart Drawer, Checkout & Account (`CartDrawer.tsx`, `CartPage.tsx`, `AccountPage.tsx`)
- **CartDrawer as Basket Preview:** Remove the fake payment form and route `"Proceed to Checkout →"` to `/cart`.
- **Separated Billing Summary:** Clearly display **Due today (E-Books)** separately from **Monthly Membership (£4.99/month, cancel anytime)** in both `CartDrawer` and `CartPage`.
- **Inline Checkout Auth:** Offer inline **Log In / Quick Register** right inside `CartPage` when unauthenticated so buyers do not lose checkout momentum.
- **GDPR & Postcode Reassurance:** Add plain-English helper copy under `"UK Postcode (optional)"` explaining its anonymised use for CIC grant mapping.

---

## 4. Modernisation & Professional Design System Plan

### A. Visual Direction: "Editorial Warmth & Civic Trust"

| Token Role | Recommended Hex | Usage & WCAG AA Rationale |
| :--- | :--- | :--- |
| **Primary Brand / Ink** | `#153534` | Headings, header/footer dark surfaces, primary solid buttons |
| **Canvas Surface** | `#FAF7F1` | Warm paper page background providing clean separation for `#FFFFFF` cards |
| **Elevated Surface** | `#FFFFFF` | Cards, forms, modals with `1px solid rgba(21, 53, 52, 0.10)` |
| **Accessible CTA Accent** | `#B54E33` | Primary terracotta CTAs and active badges (≥4.8:1 contrast with `#FFFFFF`) |
| **Highlight / Ochre** | `#8A6820` / `#D6B979` | `#8A6820` on light backgrounds; `#D6B979` strictly on `#153534` dark surfaces |
| **Body & Muted Ink** | `#222927` / `#4E5653` | High-legibility body copy and accessible secondary labels (≥6.0:1 contrast) |

- **Typography:** Pair `DM Serif Display` for editorial headlines with `Inter` (or `Plus Jakarta Sans`) for UI/body, applying `font-variant-numeric: tabular-nums` to all prices, order IDs, and counts. Self-host or preload WOFF2 subsets (`400`, `600`) for low-data mobile performance.
- **Signature Element:** An **"Impact & Open Access Ribbon"** pairing tactile digital book covers with transparent UK CIC mission messaging and persistent access to free crisis support.

### B. 3-Phase Implementation Roadmap

| Phase | Scope & Focus | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1: Structural & Trust Fixes** | Broken routes, UK payment alignment & WCAG AA baseline | Register `/resources`, `/cart`, `/checkout/success`, `/checkout/cancelled` in `router.tsx`; remove all `UPI/NetBanking` UI; turn `CartDrawer` into a basket preview linking to `/cart`; separate one-time vs. recurring totals; update CSS contrast tokens (`#B54E33`, `#4E5653`, `#FAF7F1`). |
| **Phase 2: Navigation & Editorial Polish** | Modern layout, low-data optimisation & A11y hardening | Add desktop top nav + UK Crisis Support strip; replace auto-sliding carousel with 3-pillar grid; remove fake claps/comments/follow on `ArticleDetailPage`; add focus-trapped drawers & WAI-ARIA tab keyboard navigation; adopt WebP `srcset` and `React.lazy` code splitting. |
| **Phase 3: Conversion & Physical-Store Readiness** | Frictionless checkout & `"Buy One, Fund One"` scalability | Add inline Login/Register inside `CartPage`; add `"Low-Data Reading Mode"` toggle and download file-size badges; prepare `"Digital"` vs. `"Physical · Buy One, Fund One"` product card badges and shipping-step checkout UI for Phase 2 expansion. |
