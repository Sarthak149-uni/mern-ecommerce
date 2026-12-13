# Hybrid Affiliate SaaS Architecture

## Product direction

Evolve the existing MERN storefront into a multi-tenant affiliate-store platform without replacing the current React/Vite, Redux Toolkit, Express, MongoDB/Mongoose, or Cloudinary stack.

The platform supports three modes:
- Store-owned: each store owner connects their own approved affiliate accounts and receives commissions directly from the network.
- Platform-managed: the platform uses its own approved affiliate accounts and is responsible for the commercial relationship and any disclosed revenue-share arrangement.
- Hybrid: a store may use either mode, subject to the relevant network's programme terms and account permissions.

A platform-managed account must not be presented as a store owner's personal affiliate account. Do not distribute or reuse network credentials across tenants unless the network explicitly permits it.

## Core domains

| Domain | Responsibility |
| --- | --- |
| User | Authentication and account identity |
| Store | Store owner, slug, branding, status and affiliate mode |
| Subscription | Plan, billing provider, renewal period and entitlement state |
| Product | Store-scoped catalogue items, source network, merchant and product metadata |
| AffiliateConnection | Encrypted credentials and connection state for platform or store scope |
| AffiliateClick | Outbound click attribution, store, product, network and timestamp |
| ImportJob | Feed/API sync status, cursor, counts and errors |
| CommissionReport | Network-reported conversions and commission data, when an authorised report is available |

## Tenant isolation rules

1. Every tenant-owned product and event must carry a store identifier.
2. Public storefront requests resolve a store from a verified slug or configured custom domain.
3. Never trust a store identifier supplied by a browser as proof of ownership.
4. Admin APIs derive store access from the authenticated user's ownership on the server.
5. Platform administrators have a separate platform-level role and audit trail.
6. Keep the current single-store catalogue working during migration; legacy products with no store identifier remain the platform's default catalogue until migrated deliberately.

## Affiliate integration design

Use provider adapters behind a common interface:
- Search products by query and filters.
- Retrieve a product by provider identifier.
- Synchronise a category using a provider cursor.
- Build a tracked destination using the selected connection context.
- Retrieve reports only where the provider offers an authorised reporting interface.

Initial adapter order:
1. Flipkart Affiliate API: registered affiliates can access category feeds, product search/details and feed downloads. Feed URLs expire and must be refreshed; use the provider-returned affiliate destination rather than guessing URL parameters.
2. Amazon India Creators API: only after the relevant Associates and Creators API access has been approved. Follow marketplace, attribution, content refresh and display rules.
3. EarnKaro: add only through an authorised/public integration or a documented partner arrangement. Do not scrape the app or automate private endpoints.

Normalise imported product fields while preserving provider IDs, source timestamps, merchant, product URL, affiliate URL, image, category, brand, price and availability. Prices and availability must be refreshed according to each provider's policy and displayed with an appropriate last-updated notice.

## Security

- Keep provider credentials server-side; never return secrets to the browser.
- Encrypt credentials at rest using an application-managed encryption key stored in deployment secrets.
- Do not log tokens, affiliate URLs containing private tracking parameters, or full credential payloads.
- Validate destination hosts against the selected provider and HTTPS before redirecting.
- Add per-store rate limits and audit records for imports, connection changes and billing events.
- Use verified payment webhooks before activating paid subscription entitlements.

## Subscription and billing

Plans are configuration, not hard-coded UI-only labels. Enforce entitlements in backend middleware (number of stores, products, import frequency, custom domains and analytics retention). Start with a free/manual state for development. Add Razorpay subscriptions only after merchant onboarding, plan IDs and webhook secrets are configured.

## Deployment

- Frontend: Vercel.
- Express API: Render.
- Database: MongoDB Atlas.
- Media: existing Cloudinary account.
- Store domains: platform subdomains first; custom domains after DNS verification.

## Delivery phases

1. Multi-tenant foundation: Store, Subscription and AffiliateConnection models; tenant-aware product ownership and access control.
2. Store onboarding: create store, slug, branding and owner dashboard.
3. Catalogue: provider adapter interface, Flipkart integration first, safe import jobs and product deduplication.
4. Hybrid attribution: store-owned and platform-managed connection selection, click events and reporting.
5. Subscription billing: plan entitlements, Razorpay checkout and verified webhooks.
6. Public launch: domain routing, security review, operational monitoring and production deployment.

## Current implementation boundary

The initial foundation models are intentionally not wired into public routes yet. Do not expose store creation or credential management until ownership checks, encryption, tenant scoping and tests are implemented together. The existing single-store app remains the working storefront during this transition.
