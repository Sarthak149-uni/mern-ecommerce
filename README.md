# MERN E-Commerce Platform

A full-stack MERN storefront with an affiliate catalogue and optional inventory products. Visitors can discover products, compare catalogue prices and continue to external merchants through tracked outbound links. The existing customer account, cart and order workflows remain available for inventory listings.

> **Project status:** Core security and configuration hardening is in progress. Configure your own secrets and run the verification steps below before deployment. Do not use real customer payments until PayPal sandbox and database transaction flows have been tested end-to-end.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| State | Redux Toolkit, React Redux |
| UI | Tailwind CSS, Radix UI, Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs, HttpOnly cookies |
| Integrations | PayPal REST SDK, Cloudinary, Multer |
| Server hardening | CORS allowlist, security response headers |

## Features

### Customer
- Register and sign in with hashed passwords and an HttpOnly session cookie.
- Browse, search and filter affiliate and inventory products.
- Open merchant destinations through a tracked redirect endpoint; outbound affiliate clicks are counted per product.
- Affiliate products are checked out on the merchant's website, not through this site's cart. Inventory products continue to use the existing cart and order flow.
- Add products to a persistent cart and update quantities.
- Save and manage delivery addresses.
- Place Cash on Delivery orders using server-side product pricing and transactional stock reservation.
- Optionally complete PayPal sandbox checkout when valid credentials are configured.
- View order history and details.
- Submit product reviews for products in paid orders.

### Administration
- Manage inventory and affiliate product listings, merchant destinations and product images.
- View outbound click totals for each affiliate product.
- Review customer orders and update their fulfilment status.
- Administrative product and order endpoints require a signed-in account with the admin role.

## Repository Layout

```text
mern-ecommerce/
├── client/                 # React + Vite storefront
│   └── src/
│       ├── components/
│       ├── config/
│       ├── pages/
│       └── store/           # Redux state and async API actions
└── server/
    ├── controllers/
    ├── helpers/             # PayPal and Cloudinary adapters
    ├── middleware/          # Session and role authorization
    ├── models/
    ├── routes/
    ├── .env.example
    └── server.js
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB (a replica-set-enabled MongoDB deployment is required for the stock/order transaction used during payment confirmation)
- MongoDB deployment with replica-set support (MongoDB Atlas free tier is suitable for a student demo)
- Cloudinary account for hosted product image uploads (optional until uploads are used)

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/Sarthak149-uni/mern-ecommerce.git
cd mern-ecommerce
```

### 2. Configure the backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` and set at least `MONGODB_URI`, a long random `JWT_SECRET`, and `CLIENT_URL` (normally `http://localhost:5173`). Cash on Delivery works without payment-provider credentials. For optional PayPal sandbox checkout, set `PAYPAL_MODE=sandbox`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_RETURN_URL` and `PAYPAL_CANCEL_URL`. The return/cancel URLs must point to the deployed frontend routes `/shop/paypal-return` and `/shop/paypal-cancel`. Configure Cloudinary values before using image uploads. Never commit `.env`.

Generate a strong secret locally:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Start the backend

```bash
npm run dev
```

The API listens on port `5000` by default. Check `http://localhost:5000/api/health` for API and database status.

### 4. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Vite normally serves the storefront at `http://localhost:5173`. For a hosted API, create `client/.env` with:

```dotenv
VITE_API_URL=https://your-api-domain.example/api
```

The default frontend API base is `http://localhost:5000/api`.

## API Groups

| Prefix | Purpose |
|---|---|
| `/api/health` | API/database health |
| `/api/auth` | Registration, login, logout and session check |
| `/api/admin/products` | Protected admin product management and Flipkart catalogue sync |
| `/api/admin/orders` | Protected admin order management |
| `/api/shop/products` | Store product browsing |
| `/api/shop/cart` | Authenticated customer cart |
| `/api/shop/address` | Authenticated delivery addresses |
| `/api/shop/order` | Authenticated checkout and order history |
| `/api/shop/search` | Product search |
| `/api/shop/review` | Public review listing; authenticated review submission |
| `/api/common/feature` | Shared feature endpoints |

## Security and Configuration Notes

- Secrets are read from environment variables. Do not add credentials to source files or commit a real `.env`.
- The API only allows configured frontend origins. Set `CLIENT_URL` to the exact deployed origin; multiple origins can be comma-separated. Security response headers are set by the Express application. Configure rate limiting at your production reverse proxy or API gateway.
- Authentication uses an HttpOnly cookie. In production, HTTPS is required for secure cookies. When frontend and API are on different sites, configure `COOKIE_SAME_SITE=none`, set `NODE_ENV=production`, and use HTTPS on both.
- Admin endpoints check both authentication and the account role.
- Cart, address, order and review handlers derive the acting user from the verified session.
- Checkout calculates line prices and order totals from database product records.
- PayPal capture executes the provider payment and checks provider response details before confirming the order. Stock is adjusted in a MongoDB transaction and repeated callbacks are guarded.
- MongoDB transactions require a replica set; use MongoDB Atlas or a properly configured replica-set deployment for payment testing.
- Public registration always creates a regular user. Promote an administrator only through a controlled database operation.
- The PayPal integration uses the legacy `paypal-rest-sdk`. Treat it as a sandbox/demo integration until the provider API and full lifecycle are verified for your deployment.

## Verification

```bash
# Backend
cd server
npm install
npm start

# Frontend production checks
cd ../client
npm install
npm run lint
npm run build
```

Also verify session restoration, rejected guest admin/cart/order calls, cross-account access denial, server-calculated totals, COD order creation and stock updates, optional PayPal sandbox approval/capture, repeated callback handling, and valid/invalid image upload behavior.

## Deployment Checklist

- [ ] Configure `MONGODB_URI` and replica-set transaction support.
- [ ] Set a unique `JWT_SECRET`.
- [ ] Set `CLIENT_URL` and frontend `VITE_API_URL`.
- [ ] Configure HTTPS and production cookie settings.
- [ ] Test COD checkout, order history and stock updates.
- [ ] Configure PayPal sandbox credentials only if enabling optional online checkout.
- [ ] Configure Cloudinary for image uploads.
- [ ] Create the administrator account through a trusted process.
- [ ] Run lint/build and the complete security/payment test checklist.

## Affiliate storefront setup

The project supports two product types:

- **Affiliate**: visitors click through to an external merchant. The API increments `affiliateClicks` and redirects to the product's configured HTTPS destination. The merchant handles payment, delivery, returns and refunds.
- **Inventory**: products remain in the existing local cart and order workflow.

### Populate the demo catalogue

After configuring `server/.env` with your Atlas `MONGODB_URI`, run:

```bash
cd server
npm install
npm run seed:affiliate
```

The idempotent seed script inserts 12 sample catalogue entries and does not overwrite matching entries already present. Images are remote sample image URLs. The seed destinations are ordinary Amazon India search URLs, **not monetized affiliate links**. They are supplied only to demonstrate outbound navigation and click tracking.


### Flipkart affiliate catalogue synchronisation

When your Flipkart Affiliate account is approved and API credentials are issued, add these variables to the **Render backend environment** (never to Vercel or frontend code):

```dotenv
FLIPKART_AFFILIATE_ID=your_tracking_id
FLIPKART_AFFILIATE_TOKEN=your_api_token
FLIPKART_MAX_PAGES_PER_CATEGORY=100
```

The protected admin endpoint `POST /api/admin/products/sync/flipkart` imports the categories and product pages from Flipkart's official Affiliate Product Feed API. It uses the official feed directory, prefers the v1.1.0 feed variant, follows `nextUrl` pagination, and upserts products by Flipkart product ID so repeated imports update existing records instead of creating duplicates. The scheduler attempts an initial sync after backend startup and repeats every 12 hours when credentials are configured. Admins can also trigger a sync from **Admin → Product catalogue → Sync Flipkart catalogue**.

The importer stores product title, description, brand, category, image, INR selling price, stock availability, merchant and the product-specific affiliate URL returned by Flipkart. Flipkart feed URLs are time-limited; the importer fetches the feed directory each run rather than persisting expired feed URLs. The per-category page limit is configurable to control catalogue size and API usage. Raise it gradually after confirming your account's feed access and service capacity.

The importer does not run until both credentials are configured. It imports only the catalogue made available to your approved affiliate account; it cannot guarantee every product on the entire Flipkart marketplace is present. Check the affiliate programme's terms for permitted display, price freshness, image use and attribution. Product availability and prices can change; refresh the feed regularly and display a merchant verification note.


### Additional merchant catalogue imports (EarnKaro)

For merchants without an approved product-feed/API integration, use the protected **Admin → Product catalogue → Download CSV template / Import EarnKaro CSV** workflow. This supports product-specific EarnKaro Profit Links for Myntra, Flipkart, AJIO, Dot & Key, mCaffeine, The Man Company, Nykaa and Dr. Sheth's.

1. Open the merchant's product page and copy its product URL.
2. In EarnKaro, use **Make Links** to generate the product-specific Profit Link. Do not use a generic merchant homepage link for a product listing.
3. Download the CSV template from Admin → Product catalogue.
4. Add product details and paste the exact EarnKaro Profit Link into `affiliateUrl`.
5. Upload the CSV. The server validates all rows and imports none if any row is invalid. Each upload is limited to 200 rows. Re-importing the same merchant + Profit Link updates its product details instead of creating another listing; affiliate click counts are preserved. Duplicate merchant + Profit Link rows within one CSV are rejected. The import result reports added, updated and unchanged counts.
6. Check product details and the destination link in Admin before promoting the product.

Required columns: `title`, `category`, `brand`, `price`, `merchantName`, `affiliateUrl`. Optional columns: `description`, `image`. Merchant names must match the supported names in the import form. Affiliate destinations must be HTTPS. Use only product images you have permission to display. Prices and stock can change; review them before publishing and refresh them regularly.

EarnKaro's published instructions describe generating Profit Links by pasting a retailer product URL into its Make Links workflow; no public product-catalogue API or automated link-generation API is documented in the public materials reviewed for this project. Therefore this import is a supported manual product-level workflow, not an automated EarnKaro API integration.

Nykaa publishes a separate affiliate programme with a product advertising API/data feed in its programme terms and dashboard guidance. That is not the same as an EarnKaro integration and requires the user's own Nykaa affiliate programme access and approval. Do not enable it until credentials and permitted feed terms are confirmed. Myntra, AJIO, Dot & Key, mCaffeine, The Man Company and Dr. Sheth's are not scraped; integrate an official feed only after the relevant programme supplies documented API/feed access and credentials.

Flipkart remains on its separate official affiliate feed integration. It requires an approved Flipkart Affiliate account and API credentials configured only in the Render backend environment.

### Enable real affiliate commissions

1. Apply to an affiliate programme for the merchant(s) you intend to promote (for example, Amazon Associates India, if eligible).
2. Wait for approval and follow the programme's disclosure, traffic, content and link-placement rules.
3. Replace each demo destination in **Admin → Products → Edit** with the exact HTTPS tracking URL issued by the affiliate network.
4. Set the merchant and affiliate network labels accurately.
5. Publish a clear affiliate disclosure near product recommendations and in the site footer/legal pages.
6. Verify click reporting and purchases inside the affiliate network dashboard. This app tracks outbound clicks only; it cannot independently confirm merchant orders or commission.

Do not invent tracking IDs, copy another publisher's tag, or claim that demo links earn commission. Merchant prices, product availability, specifications and images can change; verify them against the merchant before publishing. Only use product imagery and brand assets you are authorized to use.

The outbound redirect endpoint is `GET /api/shop/products/out/:id`. It only redirects to configured HTTPS URLs on products marked as affiliate listings.

## Author

**Sarthak Uniyal** — [GitHub](https://github.com/Sarthak149-uni)

## Repository

[github.com/Sarthak149-uni/mern-ecommerce](https://github.com/Sarthak149-uni/mern-ecommerce)

## Free-tier deployment (Vercel + Render + MongoDB Atlas)

The repository includes a root-level `vercel.json` for the React/Vite frontend and a `render.yaml` Blueprint for the Express API.

### 1. Create the database

1. Create a free MongoDB Atlas cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with a strong password.
3. Allow the Render service to connect in Atlas Network Access. For a temporary student demo, you may use `0.0.0.0/0`; restrict this to trusted IP ranges when practical.
4. Copy the Atlas connection string and replace its username, password and database name.

### 2. Deploy the API on Render

1. Create a new Blueprint from this GitHub repository at [Render](https://render.com/).
2. Render reads `render.yaml` and creates the Node web service with `server/` as its root directory.
3. Set the required secret environment values in the Render service:
   - `MONGODB_URI`: Atlas connection string
   - `JWT_SECRET`: a unique random secret (generate with the command above)
   - `CLIENT_URL`: the exact Vercel production origin, e.g. `https://your-store.vercel.app`
4. Set Cloudinary values only if product image uploads are enabled.
5. Wait for the deployment health check at `/api/health` to pass and copy the Render service URL.

### 3. Deploy the frontend on Vercel

1. Import the same GitHub repository into [Vercel](https://vercel.com/).
2. Keep the repository root as the project root; the checked-in `vercel.json` builds the `client/` application and configures SPA routing.
3. Add the environment variable `VITE_API_URL` with the Render URL plus `/api`, e.g. `https://your-api.onrender.com/api`.
4. Deploy and copy the production Vercel origin.
5. Return to Render and set `CLIENT_URL` to that exact origin, then redeploy the API.

### 4. Test the deployed application

- Open `https://your-api.onrender.com/api/health` and confirm the database reports `connected`.
- Register a customer, sign in, add a product to cart, add a delivery address and place a COD order.
- Confirm the order appears in the account order history and the product stock decreases once.
- Sign in as an administrator and test product/order management.
- Test session persistence after refresh. Production cookies use `SameSite=None; Secure` by default; set `COOKIE_SAME_SITE=none` explicitly on Render.
- If browser cookie restrictions prevent cross-site sessions, use a custom domain/proxy arrangement that serves the API under the same site as the frontend.

### Important free-tier notes

Render free web services may sleep after inactivity, causing a slow first request. Free-tier availability, quotas and policies can change. This deployment is intended for a portfolio/student demonstration, not a production store handling real customer data or payments.
