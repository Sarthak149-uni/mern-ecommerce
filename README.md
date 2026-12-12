# MERN E-Commerce Platform

A full-stack e-commerce application built with React, Vite, Redux Toolkit, Node.js, Express and MongoDB. It includes customer authentication, product discovery, shopping cart, saved delivery addresses, PayPal checkout, order history, reviews and administrative product/order management.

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
- Browse, search and filter products.
- Add products to a persistent cart and update quantities.
- Save and manage delivery addresses.
- Create an order using server-side product pricing.
- Complete PayPal payment and view order history/details.
- Submit product reviews for products in paid orders.

### Administration
- Manage product listings and product images.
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
- PayPal sandbox application credentials for testing checkout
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

Edit `server/.env` and set at least `MONGODB_URI`, a long random `JWT_SECRET`, and `CLIENT_URL` (normally `http://localhost:5173`). For PayPal checkout, set `PAYPAL_MODE=sandbox`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_RETURN_URL` and `PAYPAL_CANCEL_URL`. The return/cancel URLs must point to the deployed frontend routes `/shop/paypal-return` and `/shop/paypal-cancel`. Configure Cloudinary values before using image uploads. Never commit `.env`.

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
| `/api/admin/products` | Protected admin product management |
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

Also verify session restoration, rejected guest admin/cart/order calls, cross-account access denial, server-calculated totals, PayPal sandbox approval/capture, repeated callback handling, stock updates, and valid/invalid image upload behavior.

## Deployment Checklist

- [ ] Configure `MONGODB_URI` and replica-set transaction support.
- [ ] Set a unique `JWT_SECRET`.
- [ ] Set `CLIENT_URL` and frontend `VITE_API_URL`.
- [ ] Configure HTTPS and production cookie settings.
- [ ] Configure PayPal sandbox credentials and test full payment flows.
- [ ] Configure Cloudinary for image uploads.
- [ ] Create the administrator account through a trusted process.
- [ ] Run lint/build and the complete security/payment test checklist.

## Author

**Sarthak Uniyal** — [GitHub](https://github.com/Sarthak149-uni)

## Repository

[github.com/Sarthak149-uni/mern-ecommerce](https://github.com/Sarthak149-uni/mern-ecommerce)
