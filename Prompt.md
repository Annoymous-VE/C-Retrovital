# Retrovital — Demo Build Prompt

## 1. Project goal

Build a **working prototype** of Retrovital, a UK social-impact publishing and membership website. The prototype should demonstrate the main customer journeys and prove that the proposed structure can grow into a production product later.

This is **not** a full production platform. Prioritise the core flows, clean architecture, clear UI, and reliable demo behaviour. Avoid implementing features that the client has not requested or defined.

### Core concept

Retrovital publishes and sells its own digital e-books only, offers a £4.99/month membership with a small set of proposed digital benefits for the demo, and publishes free educational content and resources across three topics. Physical products and physical fulfilment are not part of this prototype:

- Mental Health
- Education
- Community

The website should make the social mission visible throughout the experience, including the cart and checkout journey.

---

## 2. Scope decisions and assumptions

Use these assumptions unless the client confirms otherwise:

- [ ] **Single-vendor store:** Retrovital is the seller. Customers can buy Retrovital's e-books; ordinary users cannot upload or sell their own products.
- [ ] **No marketplace:** Do not build seller registration, seller dashboards, seller payouts, commissions between sellers, or multi-vendor inventory.
- [ ] **E-books only:** The demo sells Retrovital's digital e-books at **£1.99 each**, with download access after confirmed payment. Do not design or implement physical products, shipping, stock management, or fulfilment.
- [ ] **Membership:** One recurring membership plan at **£4.99/month**. Keep the demo benefits minimal and digital: (1) access to a small members-only library containing 2–3 bonus guides/resources that are not part of the public free-resource hub; and (2) early access to selected new e-books before their public release. Clearly label these as proposed demo benefits pending client approval. Do not invent additional benefits or build complex membership tiers.
- [ ] **Customer accounts:** Add basic email-and-password registration/login so a subscriber can access the member library and see membership status. Keep account functionality limited to authentication, member access, and subscription status; do not build elaborate profiles or social login.
- [ ] **Free resources stay free:** Users can view and download them without registering or paying.
- [ ] **No community platform:** “Community” is a blog category only. Do not build WhatsApp/Telegram groups, forums, chatrooms, member messaging, or user-generated discussion features.
- [ ] **Social impact copy must be honest:** Show a non-numeric message about supporting Retrovital's mission. Do not claim a specific donation amount, number of people helped, or funded outcome until the client supplies an approved calculation.
- [ ] **Affiliate tracking is attribution only:** Record the referral code and UTM information against a visit/order. Do not calculate or pay affiliate commissions until the client defines the reward rules.
- [ ] **One payment provider for the demo:** Use Stripe test mode. Keep the payment code modular so PayPal can be added later; do not implement both providers in this prototype.

### Proposed minimum subscriber benefits (demo assumption)

A £4.99/month active subscriber receives only these two benefits in the prototype:

1. **Members-only digital library:** Access to 2–3 bonus guides/resources curated by Retrovital. These must be distinct from the resources available to everyone for free.
2. **Early access to selected e-books:** Active members can access selected new e-books before their public release date. The admin can mark an e-book for early access and set its public release date.

The Member Area should show these benefits clearly, display the user's subscription status, and deny access when the subscription is inactive. These benefits are proposed for the demo and must be confirmed by the client before being presented as the final membership offer. No forum, private group, chat, member-to-member interaction, or community platform is included.
- [ ] **Demo content:** Use clearly labelled sample articles, e-books, resources, and crisis-support links. Replace all sample content and legal copy with client-approved material before launch.

---

# 3. Implementation checklist — build in this order

Complete each phase before moving to the next. The order is designed to get a coherent, demonstrable prototype working without prematurely building production complexity.

## Phase 0 — Confirm demo inputs and boundaries

- [ ] Confirm the Retrovital name, logo, brand colours, fonts, and preferred visual style. Use a temporary text logo if assets are unavailable.
- [ ] Prepare sample content: at least 3 e-books, 1 membership plan, 1–2 articles per blog category, and 2–3 free downloadable resources.
- [ ] Confirm that all e-books are priced at £1.99 and the membership is £4.99/month, in GBP.
- [ ] Present the proposed demo membership benefits (members-only bonus digital library and early access to new e-books) for client approval. Do not describe them as confirmed contractual benefits until approved.
- [ ] Ask the client for the approved social-impact explanation or calculation. Until confirmed, use non-quantified wording only.
- [ ] Ask which email marketing platform they use. Build an adapter so the provider can be connected later.
- [ ] Ask the client for approved privacy, cookie, terms, refund, and GDPR consent wording. Use clearly marked demo placeholders until provided.
- [ ] Confirm which crisis-support organisations and links Retrovital wants to display. Do not invent emergency advice or present sample links as client-approved.

**Done when:** The prototype scope, sample data, and unconfirmed assumptions are documented. No marketplace or unrequested functionality has been added.

## Phase 1 — Set up the project and application shell

- [ ] Create a repository with separate `frontend` and `backend` applications.
- [ ] Add environment-variable configuration and an `.env.example` file. Never commit API keys, Stripe secrets, passwords, or real customer data.
- [ ] Create the React application, FastAPI application, database connection, and a health-check endpoint.
- [ ] Add a consistent header, footer, navigation, page layout, loading state, empty state, and error state.
- [ ] Add navigation links for Home, Store, Membership, Awareness Hub, Free Resources, and Cart.
- [ ] Make the layout responsive and mobile-first from the beginning.

**Done when:** The frontend runs, the backend responds to a health check, and all main pages can be opened even if some pages initially contain sample content.

## Phase 2 — Create the minimum database and seed data

- [ ] Create an `Ebook` model with fields such as title, slug, description, price in pence, currency, cover image, downloadable file reference, publication status, and optional release/early-access date.
- [ ] Set the demo e-book price to `199` pence and currency to `GBP`. Store money as integer minor units, not floating-point values.
- [ ] Create a `MembershipPlan` model or configuration for the £4.99/month plan.
- [ ] Create a `MemberResource` model for bonus digital guides/resources that are available only to active members. Keep these separate from paid e-book catalogue items and public free resources.
- [ ] Add a basic user account model with email, password hash, and account timestamps. Never store plaintext passwords.
- [ ] Create `Article` and `ArticleCategory` models. Categories must include Mental Health, Education, and Community.
- [ ] Create a `Resource` model for public downloads, including title, description, category, and file reference.
- [ ] Create basic `User`, `Customer` (or a unified user/customer record), `Order`, `OrderItem`, `Subscription`, `Affiliate`, and `Attribution` records as needed for the demo journeys. Link each subscription to the authenticated user.
- [ ] Seed 2–3 sample members-only bonus resources and mark a small number of e-books as available for early access to active members.
- [ ] Create database migrations and a seed script for demo products, articles, resources, and the membership plan.
- [ ] Keep database access behind model/repository/service layers rather than writing SQL directly inside API routes.

**Done when:** The database can be created from migrations and populated with repeatable demo data using one command.

## Phase 3 — Build the public website and homepage

- [ ] Build a homepage explaining Retrovital's mission in plain language.
- [ ] Add clear entry points to the e-book store, membership, Awareness Hub, and Free Resources.
- [ ] Show featured e-books, recent articles, and a concise social-impact message.
- [ ] Add calls to action such as “Explore the e-books”, “Become a member”, and “Explore resources”.
- [ ] Ensure the layout works on mobile, tablet, and desktop.

**Done when:** A visitor can understand what Retrovital does and navigate to every core area from the homepage.

## Phase 4 — Build the Store and e-book product pages

- [ ] Display available e-books in a product listing/grid.
- [ ] Show each e-book's cover, title, short description, and £1.99 price.
- [ ] Add an e-book detail page with a longer description and purchase action.
- [ ] If an e-book has an early-access release date, allow active members to access it before its public release date; show a clear release message to non-members.
- [ ] Add category or topic labels only if useful for the sample catalogue; do not build a complex product taxonomy.
- [ ] Add an “Add to cart” action for each e-book.
- [ ] Show a useful empty state when there are no products.
- [ ] Load products from the backend API rather than hardcoding them in the page components.

**Done when:** A visitor can browse e-books, open a product detail page, and add an e-book to the cart.

## Phase 5 — Build the Awareness Hub / Blog

- [ ] Create an Awareness Hub landing page showing recent and featured articles.
- [ ] Add exactly three initial category filters: Mental Health, Education, and Community.
- [ ] Allow visitors to filter articles by category.
- [ ] Create an article detail page with title, category, author or organisation name, publication date, cover image, and article body.
- [ ] Add simple pagination or a “Load more” action if the article list grows; do not add complex search infrastructure for the demo.
- [ ] Add relevant calls to action within or after an article, such as viewing free resources, exploring e-books, or learning about membership.
- [ ] Use sample articles that are clearly marked as demo content until the client approves final content.

**Done when:** A visitor can browse the Awareness Hub, filter by all three categories, and read a complete article.

## Phase 6 — Build the Free Resources hub

- [ ] Create a separate Free Resources page.
- [ ] Display resources with a title, short description, topic/category, and download action.
- [ ] Allow downloads without account creation, email submission, payment, or membership.
- [ ] Store files in a replaceable storage layer. Use local demo files for development and leave a clear path to object storage for production.
- [ ] Add a crisis-support section with links supplied or approved by the client.
- [ ] Open external support links safely and label them clearly.

**Done when:** A visitor can download a free resource without logging in and can find the crisis-support links.

## Phase 7 — Build the cart and social-impact display

- [ ] Create a cart page or side panel with e-book title, quantity, unit price, line total, and subtotal.
- [ ] Allow users to change quantities and remove items.
- [ ] Add the £4.99/month membership as a cart item or subscription selection.
- [ ] Make it visually clear which items are one-time purchases and which are recurring.
- [ ] Display a social-impact message that updates based on the cart contents. For the demo, it can be a rule-based message such as “Your purchase supports Retrovital's work in mental health, education, and community development.”
- [ ] Keep the impact message and any future calculation in a dedicated impact service/configuration, not hardcoded throughout the UI.
- [ ] Do not show a made-up donation total or number of beneficiaries. Add quantified impact only after Retrovital provides an approved formula and evidence for it.
- [ ] Recalculate prices and totals on the backend. Never trust prices sent by the browser.

**Done when:** A visitor can add multiple e-books and the membership to the cart, see accurate totals, and understand the social mission connected with the purchase.

## Phase 8 — Add Stripe test checkout and payment confirmation

- [ ] Create Stripe products/prices in test mode for the £1.99 e-books and £4.99/month membership, or map local catalogue entries to Stripe Price IDs.
- [ ] Create a backend endpoint that validates cart items against the database and creates a Stripe Checkout Session.
- [ ] Use Stripe-hosted Checkout to avoid building or storing card details in the prototype.
- [ ] Support e-book-only purchases as a one-time payment.
- [ ] Support a cart containing both e-books and membership in one Checkout Session: use subscription mode when a recurring membership item is present and include e-books as one-time line items on the initial invoice. Confirm this behaviour against the current Stripe API documentation during implementation.
- [ ] Add success and cancellation pages. The success page must not independently mark an order as paid just because the visitor returned to it.
- [ ] Add a Stripe webhook endpoint. Verify the webhook signature using the raw request body and the endpoint signing secret.
- [ ] Process relevant Checkout and subscription events, including successful checkout/payment and subscription updates or cancellations.
- [ ] Make webhook processing idempotent so that receiving the same event more than once does not create duplicate orders or entitlements.
- [ ] Mark an order as paid and create the download entitlement only after the backend receives and verifies the appropriate payment event.
- [ ] Store Stripe customer, Checkout Session, payment, and subscription identifiers where needed; do not store card data.
- [ ] Use Stripe test cards and Stripe CLI/webhook forwarding for local end-to-end testing.

**Done when:** A test customer can pay through Stripe Checkout, the verified webhook updates the database, and the correct order or membership status appears in the demo.

## Phase 9 — Add accounts, e-book download access, and member benefits

- [ ] Add basic email-and-password registration, login, and logout. Hash passwords securely and protect authenticated API routes. Do not add social login, multi-factor authentication, or password-reset workflows for this prototype.
- [ ] Require users to log in before checkout in this prototype so purchases and subscriptions are consistently linked to an account. After confirmed payment, create the relevant e-book download entitlement or membership access.
- [ ] Provide a download link in the user's account/library and on the order confirmation page. Use a short-lived signed link or a backend-controlled download endpoint rather than exposing private file paths.
- [ ] Ensure unpaid or cancelled orders cannot download paid e-books.
- [ ] Show membership status based on verified Stripe subscription events: active, cancelled, or inactive/past due as appropriate for the demo.
- [ ] Create a simple Member Area accessible only to users with an active membership.
- [ ] In the Member Area, display 2–3 sample bonus digital guides/resources that are not available in the public free-resource hub.
- [ ] Add a small “Early access” section that lets active members view designated upcoming e-books before their public release date. Non-members should see the release date and a membership prompt, not the protected file.
- [ ] Revoke member-only access when a subscription becomes inactive or expires, based on verified Stripe webhook events.
- [ ] Add a basic “My Account” page showing purchased e-books, current membership status, and a link to manage/cancel the subscription if Stripe Customer Portal is enabled.
- [ ] Do not build a private community, member messaging, forums, or elaborate account settings.

**Done when:** Users can register and log in, paid e-books can be downloaded by their purchaser, active members can access the bonus library and early-access titles, and member-only access is removed when the subscription is no longer active.

## Phase 10 — Add customer data capture and email-platform adapter

- [ ] Collect the customer's name and email during checkout.
- [ ] Collect a user segment (for example, student, educator, supporter, or other) where appropriate.
- [ ] Make UK postcode optional.
- [ ] Add a clear, unchecked marketing-consent checkbox. Do not combine necessary order communications with optional marketing consent.
- [ ] Store consent status, timestamp, and the version of the consent wording shown to the user.
- [ ] Validate input on both frontend and backend.
- [ ] Create an email-marketing service interface so the application is not tightly coupled to one provider.
- [ ] For the demo, use a mock/logging adapter by default if API credentials are not available. Connect the client-selected platform (for example, Brevo or Mailchimp) when credentials and approval are supplied.
- [ ] Send only contacts with the appropriate consent to marketing lists. Do not treat a purchase as automatic marketing consent.
- [ ] Handle provider failures without breaking checkout or order creation; log the failure and allow a safe retry.

**Done when:** Customer details and consent are stored correctly, and the mock or configured email provider receives the intended contact data.

## Phase 11 — Add UTM and affiliate referral attribution

- [ ] Read standard UTM query parameters: `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, and `utm_content`.
- [ ] Support an affiliate referral parameter such as `ref=AFFILIATE_CODE`.
- [ ] Store first-touch and/or last-touch attribution for the visitor using a clear, documented rule.
- [ ] Preserve attribution through browsing and attach it to the order/Checkout Session metadata where possible.
- [ ] Validate referral codes against known affiliate records; ignore unknown or malformed codes safely.
- [ ] Add a simple admin view or order detail showing the captured referral code and UTM fields.
- [ ] Respect applicable cookie/privacy consent requirements before storing non-essential tracking data.
- [ ] Do not build affiliate registration, affiliate dashboards, commission calculations, payouts, or reward redemption until the client defines the programme rules.

**Done when:** A demo visit using a known referral URL retains its attribution and the resulting order displays the correct source and affiliate code.

## Phase 12 — Build a minimal admin area / CMS

- [ ] Add a basic admin login for the demo. Keep demo credentials in environment variables or a seeded admin user; never hardcode production secrets. Reuse the authentication foundation while keeping admin authorization separate from ordinary customer/member access.
- [ ] Protect admin API endpoints on the backend, not only by hiding frontend links.
- [ ] Allow the admin to create, edit, publish/unpublish, and delete e-books, including setting an early-access release date.
- [ ] Allow the admin to create, edit, publish/unpublish, and delete articles and assign one of the three categories.
- [ ] Allow the admin to add, edit, and remove public free resources and their download files.
- [ ] Allow the admin to add, edit, and remove members-only bonus resources, and mark e-books for member early access with a release date.
- [ ] Show a simple list of orders, payment status, membership status, and captured attribution.
- [ ] Keep the admin interface simple: forms, tables, status labels, and basic validation are enough.
- [ ] Do not build advanced roles, staff permissions, analytics dashboards, bulk imports, or a complex page builder for the prototype.

**Done when:** A demo administrator can manage the content shown on the public website and inspect basic orders/membership/attribution records.

## Phase 13 — Responsive, accessibility, security, and low-data checks

- [ ] Test all core pages at mobile, tablet, and desktop widths.
- [ ] Use compressed images (prefer WebP/AVIF where supported), sensible image dimensions, and lazy loading below the fold.
- [ ] Avoid autoplay video, heavy animation, unnecessary large libraries, and oversized assets.
- [ ] Use semantic headings, landmarks, buttons, and form labels.
- [ ] Ensure keyboard navigation, visible focus states, sufficient colour contrast, meaningful image alt text, and accessible validation/error messages.
- [ ] Check forms and key flows against WCAG 2.2 AA expectations; treat this as an implementation target, not a legal certification.
- [ ] Use HTTPS in the deployed demo and keep secrets on the server.
- [ ] Configure CORS for the known frontend origin; do not use unrestricted CORS in production.
- [ ] Validate and sanitise user input, validate uploaded file types/sizes, and avoid exposing private files.
- [ ] Add basic rate limiting to sensitive public endpoints such as login, checkout creation, and contact submission if supported by the deployment environment.
- [ ] Add useful backend logging without logging passwords, payment secrets, or unnecessary personal data.

**Done when:** The main customer journeys work on a phone, forms and navigation are keyboard-usable, and no secrets or private download files are exposed.

## Phase 14 — Final demo testing and deployment

- [ ] Add a repeatable seed command so the demo can be reset to a known state.
- [ ] Test the full flow: homepage → store → product → cart → Stripe test checkout → verified webhook → download.
- [ ] Test the mixed cart flow: e-book(s) + membership in one checkout.
- [ ] Test membership purchase, renewal/status update simulation, and cancellation event handling in Stripe test mode.
- [ ] Test all three blog category filters and article pages.
- [ ] Test public resource downloads without registration.
- [ ] Test a referral URL and verify that UTM/affiliate data appears on the resulting order.
- [ ] Test marketing consent on and off and verify that only opted-in contacts reach the marketing adapter.
- [ ] Test invalid requests, empty cart, failed payment, duplicate webhook event, unavailable API, and missing resource file.
- [ ] Add a README with setup instructions, environment variables, seed instructions, test instructions, Stripe webhook setup, and known limitations.
- [ ] Deploy the frontend and backend to demo hosting, configure HTTPS, and use a PostgreSQL database if the deployed environment requires persistent shared data.
- [ ] Keep the demo clearly labelled as a prototype and use Stripe test mode only.

**Done when:** Another developer can set up the project from the README, seed it, run it, and demonstrate all agreed prototype journeys without manual database editing.

---

# 4. Recommended minimal technology stack

Use a simple frontend/backend split. It is familiar, easy to debug, and gives clear boundaries for future development.

| Layer | Recommended technology | Why it is suitable |
|---|---|---|
| Frontend | React + TypeScript + Vite | Fast development, component-based UI, type checking, straightforward deployment. |
| Styling | Tailwind CSS | Responsive styling without introducing a large UI framework. |
| Routing | React Router | Simple page and admin route management. |
| Cart state | Zustand | Small, straightforward shared cart state. Keep prices authoritative on the backend. |
| API calls | Native `fetch` through one shared API client | Avoid an unnecessary data-fetching dependency for a small prototype. |
| Backend | Python + FastAPI | Clear REST API structure, validation, automatic API docs, and good separation of concerns. |
| Validation | Pydantic | Validate request and response data at the API boundary. |
| ORM / database access | SQLAlchemy 2 | Keeps database logic separate and supports SQLite for local demo and PostgreSQL later. |
| Authentication | FastAPI OAuth2 password flow + signed JWT access tokens, with a maintained password-hashing library such as `pwdlib` | Minimal email/password accounts for member access; keep tokens short-lived and passwords securely hashed. |
| Migrations | Alembic | Version-controlled database schema changes. |
| Demo database | SQLite locally | Minimal setup and easy local development. Use PostgreSQL for a deployed shared demo or production. |
| Payments | Stripe Checkout + Stripe Python SDK | Hosted test checkout avoids handling card data and supports one-time purchases and recurring memberships. |
| Payment events | Stripe webhooks | Backend-confirmed payment and subscription status. Verify signatures and process events idempotently. |
| Email marketing | Provider adapter; mock by default, then client-selected Brevo/Mailchimp API | The client has not selected a provider. Avoid blocking the demo on provider credentials. |
| File storage | Local files for development behind a storage service interface | Simple for the prototype; can be replaced with S3-compatible/object storage later. |
| Backend tests | Pytest | Test API routes, services, payment event handling, and business rules. |
| Frontend tests | Vitest + React Testing Library (only for key components/flows) | Test critical UI behaviour without building a large testing setup. |
| Python tooling | `uv` | Fast dependency and virtual-environment management. |
| Deployment option | Vercel (frontend) + Render (backend) + managed PostgreSQL | Straightforward demo deployment. Any equivalent hosting provider is acceptable. |

### Keep dependencies deliberately small

- [ ] Do not add Redux, a microservice framework, Kubernetes, message brokers, or a complex event bus for this prototype.
- [ ] Do not add a separate search engine. Use database filtering for the small demo blog catalogue.
- [ ] Do not build a custom card-payment form. Redirect to Stripe-hosted Checkout.
- [ ] Do not add a heavy CMS product. The minimal admin screens and database-backed content are sufficient for the demo.
- [ ] Do not implement PayPal alongside Stripe in the demo. Keep payment operations behind a service interface so another provider can be added later.

### Important payment implementation note

The cart can contain one-time e-books and a recurring membership. For Stripe Checkout, use `payment` mode when the cart contains only one-time items. When the cart contains a recurring membership, use `subscription` mode and include the e-books as one-time line items in the initial subscription checkout. Confirm the exact parameters against the current Stripe API documentation when implementing.

Useful official references:

- [Stripe Checkout Sessions API](https://docs.stripe.com/api/checkout/sessions/create)
- [Stripe Webhooks documentation](https://docs.stripe.com/webhooks)
- [Stripe Python SDK](https://github.com/stripe/stripe-python)

---

# 5. Suggested scalable folder structure

Use a **monorepo** with independent frontend and backend folders. Keep each business feature grouped together, and separate API routes, data models, validation schemas, and business services. This makes it easier to customise features and isolate bugs.

```text
retrovital-demo/
│
├── README.md
├── Prompt.md
├── .gitignore
├── .env.example
├── docker-compose.yml                 # Optional: local PostgreSQL later
│
├── docs/
│   ├── architecture.md                # High-level app architecture
│   ├── api-overview.md                # Main API routes and examples
│   ├── demo-scope.md                  # Prototype boundaries and assumptions
│   └── decisions.md                   # Important technical decisions
│
├── frontend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/
│   │       ├── logo.svg
│   │       └── placeholders/
│   │
│   └── src/
│       ├── main.tsx
│       ├── app/
│       │   ├── App.tsx
│       │   ├── router.tsx
│       │   └── providers.tsx
│       │
│       ├── assets/
│       │   ├── images/
│       │   └── icons/
│       │
│       ├── components/
│       │   ├── common/                 # Header, footer, navigation, loaders
│       │   ├── layout/                 # Page layouts and containers
│       │   └── ui/                     # Reusable buttons, inputs, cards, modals
│       │
│       ├── features/
│       │   ├── auth/
│       │   │   ├── api.ts
│       │   │   ├── authStore.ts
│       │   │   ├── pages/              # Register, login
│       │   │   └── components/
│       │   │
│       │   ├── account/
│       │   │   ├── api.ts
│       │   │   ├── pages/              # My account, purchased e-books
│       │   │   └── components/
│       │   │
│       │   ├── member-area/
│       │   │   ├── api.ts
│       │   │   ├── pages/              # Members-only library, early access
│       │   │   └── components/
│       │   │
│       │   ├── home/
│       │   │   ├── pages/
│       │   │   └── components/
│       │   │
│       │   ├── catalog/
│       │   │   ├── api.ts
│       │   │   ├── types.ts
│       │   │   ├── pages/
│       │   │   └── components/
│       │   │
│       │   ├── cart/
│       │   │   ├── cartStore.ts
│       │   │   ├── types.ts
│       │   │   ├── pages/
│       │   │   └── components/
│       │   │
│       │   ├── checkout/
│       │   │   ├── api.ts
│       │   │   ├── pages/              # Success and cancelled pages
│       │   │   └── components/
│       │   │
│       │   ├── membership/
│       │   │   ├── api.ts
│       │   │   ├── pages/
│       │   │   └── components/
│       │   │
│       │   ├── awareness/
│       │   │   ├── api.ts
│       │   │   ├── pages/              # Hub, category, article detail
│       │   │   └── components/
│       │   │
│       │   ├── resources/
│       │   │   ├── api.ts
│       │   │   ├── pages/
│       │   │   └── components/
│       │   │
│       │   ├── impact/
│       │   │   ├── impactMessages.ts
│       │   │   └── components/
│       │   │
│       │   ├── tracking/
│       │   │   ├── attribution.ts
│       │   │   └── types.ts
│       │   │
│       │   └── admin/
│       │       ├── api.ts
│       │       ├── pages/
│       │       └── components/
│       │
│       ├── hooks/                      # Shared custom React hooks
│       ├── lib/
│       │   ├── apiClient.ts            # Base URL, request and error handling
│       │   ├── formatCurrency.ts
│       │   └── validators.ts
│       │
│       ├── styles/
│       │   └── globals.css
│       ├── types/                      # Shared frontend-only types
│       └── tests/
│           ├── setup.ts
│           └── components/
│
└── backend/
    ├── pyproject.toml
    ├── alembic.ini
    ├── migrations/
    │   ├── env.py
    │   └── versions/
    │
    ├── app/
    │   ├── main.py                     # FastAPI application entry point
    │   │
    │   ├── api/
    │   │   ├── deps.py                 # Shared dependencies
    │   │   └── v1/
    │   │       ├── router.py
    │   │       └── endpoints/
    │   │           ├── health.py
    │   │           ├── products.py
    │   │           ├── checkout.py
    │   │           ├── webhooks.py
    │   │           ├── memberships.py
    │   │           ├── articles.py
    │   │           ├── resources.py
    │   │           ├── contacts.py
    │   │           ├── attribution.py
    │   │           └── admin.py
    │   │
    │   ├── core/
    │   │   ├── config.py               # Environment-based settings
    │   │   ├── logging.py
    │   │   └── security.py             # Demo admin authentication helpers
    │   │
    │   ├── db/
    │   │   ├── base.py
    │   │   ├── session.py
    │   │   └── init_db.py
    │   │
    │   ├── models/                     # SQLAlchemy database models
    │   │   ├── product.py
    │   │   ├── membership.py
    │   │   ├── customer.py
    │   │   ├── order.py
    │   │   ├── article.py
    │   │   ├── resource.py
    │   │   ├── affiliate.py
    │   │   └── webhook_event.py
    │   │
    │   ├── schemas/                    # Pydantic request/response schemas
    │   │   ├── product.py
    │   │   ├── checkout.py
    │   │   ├── membership.py
    │   │   ├── article.py
    │   │   ├── resource.py
    │   │   ├── contact.py
    │   │   └── attribution.py
    │   │
    │   ├── repositories/               # Database query functions
    │   │   ├── products.py
    │   │   ├── orders.py
    │   │   ├── articles.py
    │   │   └── resources.py
    │   │
    │   ├── services/                   # Business rules; no HTTP details
    │   │   ├── catalog_service.py
    │   │   ├── checkout_service.py
    │   │   ├── order_service.py
    │   │   ├── membership_service.py
    │   │   ├── download_service.py
    │   │   ├── impact_service.py
    │   │   ├── attribution_service.py
    │   │   ├── contact_service.py
    │   │   └── cms_service.py
    │   │
    │   ├── integrations/               # External providers behind adapters
    │   │   ├── payments/
    │   │   │   ├── base.py             # Payment-provider interface
    │   │   │   └── stripe_provider.py
    │   │   └── marketing/
    │   │       ├── base.py             # Marketing-provider interface
    │   │       ├── mock_provider.py
    │   │       └── brevo_provider.py   # Add only when provider is confirmed
    │   │
    │   └── utils/
    │       ├── currency.py
    │       └── files.py
    │
    ├── storage/
    │   ├── ebooks/                     # Local demo e-book files; do not commit licensed files
    │   └── resources/                  # Local demo free-resource files
    │
    ├── scripts/
    │   ├── seed_demo_data.py
    │   └── create_demo_admin.py
    │
    └── tests/
        ├── conftest.py
        ├── test_products.py
        ├── test_checkout.py
        ├── test_webhooks.py
        ├── test_memberships.py
        ├── test_articles.py
        ├── test_resources.py
        └── test_attribution.py
```

### Folder-structure rules

- [ ] **API endpoints stay thin:** validate the request, call a service, and return a response. Do not put payment or business rules directly in route handlers.
- [ ] **Services own business logic:** cart validation, order creation, membership status, impact messaging, attribution, and download permissions belong in services.
- [ ] **Repositories own database queries:** keep database query code out of React components and external-provider integrations.
- [ ] **Integrations are replaceable:** Stripe and the email marketing provider should be accessed through service/provider interfaces. This makes adding PayPal or changing email vendors less invasive.
- [ ] **Models and schemas are different:** SQLAlchemy models represent stored database data; Pydantic schemas define validated API input/output.
- [ ] **Features are grouped by domain:** keep catalogue code together, blog code together, checkout code together, etc. Avoid one giant `components` or `utils` folder containing unrelated logic.
- [ ] **Configuration comes from environment variables:** use `.env.example` to document required variables, but never commit a real `.env` file.
- [ ] **Keep files private where needed:** paid e-books must be delivered through a permission-checked backend route or signed URL; free resources can be public.
- [ ] **Version the database:** every schema change should have an Alembic migration.

---

# 6. Environment variables

Create `.env.example` files with placeholder values. Keep actual secrets in local ignored `.env` files or the hosting provider's secret manager.

```env
# Backend
APP_ENV=development
DATABASE_URL=sqlite:///./retrovital_demo.db
FRONTEND_URL=http://localhost:5173
API_BASE_URL=http://localhost:8000

# Stripe test mode
STRIPE_SECRET_KEY=sk_test_replace_me
STRIPE_WEBHOOK_SECRET=whsec_replace_me
STRIPE_EBOOK_PRICE_ID=price_replace_me
STRIPE_MEMBERSHIP_PRICE_ID=price_replace_me

# Marketing provider (optional for demo)
MARKETING_PROVIDER=mock
BREVO_API_KEY=replace_me

# Admin demo account - use a hashed password in the database in the actual implementation
DEMO_ADMIN_EMAIL=admin@example.com
DEMO_ADMIN_PASSWORD=replace_me

# Frontend
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Do not expose secret keys as frontend variables. Only variables intentionally prefixed for frontend use should be bundled into the browser application.

---

# 7. Minimum demo acceptance checklist

The prototype is ready to show when all of the following work:

- [ ] A visitor can open the homepage and navigate to Store, Membership, Awareness Hub, and Free Resources.
- [ ] A visitor can browse e-books priced at £1.99 and add more than one to the cart.
- [ ] A visitor can register, log in, and add the £4.99/month membership to the cart.
- [ ] The cart shows correct totals and clearly distinguishes one-time purchases from recurring membership.
- [ ] The cart displays an honest, non-quantified social-impact message.
- [ ] A visitor can complete a Stripe test payment for e-books only.
- [ ] A visitor can complete a Stripe test checkout containing e-books and membership together.
- [ ] The backend confirms payment through a verified webhook, not just the browser success redirect.
- [ ] A paid e-book can be downloaded by its purchaser; an unpaid e-book cannot.
- [ ] Users can register, log in, and log out; checkout is linked to the authenticated account.
- [ ] Membership status is recorded and can be displayed after the Stripe event is processed.
- [ ] An active member can access the sample members-only digital library and early-access e-books.
- [ ] A non-member cannot access member-only files or early-access downloads.
- [ ] A user can see purchased e-books and membership status on a basic account page.
- [ ] The Awareness Hub filters articles by Mental Health, Education, and Community.
- [ ] A visitor can read an article and download free resources without creating an account.
- [ ] A visitor can see the approved crisis-support links.
- [ ] Name, email, segment, optional postcode, and consent are captured as scoped.
- [ ] UTM and affiliate referral data can be attached to a demo order.
- [ ] The admin can manage e-books, articles, and free resources.
- [ ] The demo works on mobile and has basic keyboard/accessibility support.
- [ ] Setup, seed, test, and run instructions are documented in `README.md`.

---

# 8. Explicitly out of scope for this prototype

Do **not** build these unless the client approves a change in scope:

- Physical products, shipping, stock management, and fulfilment.
- Multi-vendor marketplace or user-to-user selling.
- Seller onboarding, seller dashboards, seller commissions, or seller payouts.
- PayPal integration in addition to Stripe.
- Affiliate self-service portal, commission engine, payout ledger, or reward redemption.
- Quantified donation/impact calculations without a client-approved formula.
- Advanced customer accounts, social login, multi-factor authentication, elaborate profiles, or password-reset workflows.
- Community features such as WhatsApp/Telegram groups, discussion forums, chatrooms, member messaging, or user-generated posts.
- Complex membership tiers, family plans, or billing features beyond the basic recurring subscription and status view.
- Advanced analytics, CRM, marketing automation journeys, or complex reporting.
- Multiple staff roles and fine-grained permissions.
- Mobile apps, multi-language support, or multi-currency checkout.
- Production compliance certification or legal review. The prototype should follow good accessibility, privacy, and security practices, but the client must provide approved legal content and arrange any required compliance review before launch.

---

# 9. Questions to resolve with the client before production

- [ ] Approve or revise the proposed £4.99/month benefits: access to a bonus digital resource library and early access to selected new e-books.
- [ ] Confirm that the client is comfortable with basic customer accounts being required for checkout and member-only access in the prototype.
- [ ] What is the approved social-impact mechanism: general mission messaging, a fixed contribution per sale, a percentage of revenue, or another method?
- [ ] If impact is quantified, who supplies and verifies the calculation and public wording?
- [ ] Which email marketing provider should be integrated?
- [ ] What are the affiliate reward rules, attribution window, commission/credit amount, and refund/cancellation treatment?
- [ ] Does the client require both Stripe and PayPal at launch, or is one provider acceptable initially?
- [ ] Who supplies and approves articles, e-books, free resources, crisis-support links, privacy wording, and terms?
- [ ] What hosting, domain, budget, expected traffic, and launch constraints should the production estimate use?

**Final instruction:** Build only the agreed prototype scope above. Prefer a small number of end-to-end flows that work reliably over a large number of half-finished features. Keep external integrations isolated, data models extensible, and setup instructions repeatable so this demo can become the foundation for the production product.
