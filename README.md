# MERN E-Commerce Platform

A full-stack e-commerce application with a React storefront and an Express/MongoDB backend. The repository separates the customer-facing client from server-side APIs and includes shopping, account, order, and administration workflows.

## Project Structure

```
mern-ecommerce/
├── client/
│   ├── src/
│   │   ├── components/    # Authentication, shopping, admin and shared UI
│   │   ├── config/
│   │   ├── lib/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── admin-view/
│   │   │   └── shopping-view/
│   │   └── store/         # Redux state
│   └── package.json
└── server/
    ├── controllers/
    ├── helpers/
    ├── models/
    ├── routes/
    │   ├── admin/
    │   ├── auth/
    │   ├── common/
    │   └── shop/
    ├── server.js
    └── package.json
```

## Implemented Application Areas

The client routes and server route registrations show the following application areas:

- User registration and login, with authentication state checked when the application loads.
- Shopping pages for browsing/listing products, searching, checkout, account details and payment return/success flows.
- Cart, address, order, product, search and review API route groups.
- Admin pages and API routes for product and order management, plus feature management.
- MongoDB/Mongoose data models for users, products, carts, addresses, orders, reviews and features.
- Redux Toolkit for client-side state management.

Payment-related client pages and PayPal return handling are present in the source. Configure and test payment credentials and provider flows before treating live payments as production-ready.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| State management | Redux Toolkit, React Redux |
| UI | Tailwind CSS, Radix UI, Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication / security libraries | JSON Web Token, bcryptjs, cookie-parser |
| Other backend libraries | Axios, Cloudinary, Multer, PayPal REST SDK |

## Prerequisites

- Node.js and npm
- MongoDB instance (local or hosted)
- Git

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/Sarthak149-uni/mern-ecommerce.git
cd mern-ecommerce
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open a second terminal:

```bash
cd mern-ecommerce/server
npm install
```

### 4. Configure MongoDB

Before starting the backend, open `server/server.js` and replace the placeholder connection string `db_url` in `mongoose.connect("db_url")` with your MongoDB connection string.

Do not commit database credentials. For a production-ready setup, move the connection string into an environment variable and read it with a configuration module.

### 5. Start the backend

From the `server` directory:

```bash
npm run dev
```

The server uses port `5000` by default (or the `PORT` environment variable if supplied).

### 6. Start the frontend

From the `client` directory:

```bash
npm run dev
```

Vite normally serves the client at `http://localhost:5173`.

## API Route Groups

The Express application mounts these route prefixes:

| Prefix | Purpose |
|---|---|
| `/api/auth` | Authentication |
| `/api/admin/products` | Admin product operations |
| `/api/admin/orders` | Admin order operations |
| `/api/shop/products` | Store product operations |
| `/api/shop/cart` | Shopping cart |
| `/api/shop/address` | Address management |
| `/api/shop/order` | Customer orders |
| `/api/shop/search` | Product search |
| `/api/shop/review` | Product reviews |
| `/api/common/feature` | Shared feature operations |

## Build the Frontend

From the `client` directory:

```bash
npm run build
```

## Configuration and Security Notes

- Keep MongoDB connection strings, JWT secrets and payment credentials out of source control.
- Configure CORS for the frontend origin used in your environment; the current server configuration allows `http://localhost:5173`.
- The backend currently contains a placeholder MongoDB URI (`db_url`). Replace it before running.
- Verify payment provider configuration and test the complete payment lifecycle in sandbox mode before deployment.
- Review and configure production security, validation, error handling and deployment settings before using real customer data.

## Author

**Sarthak Uniyal**

- GitHub: [Sarthak149-uni](https://github.com/Sarthak149-uni)

## Repository

[https://github.com/Sarthak149-uni/mern-ecommerce](https://github.com/Sarthak149-uni/mern-ecommerce)
