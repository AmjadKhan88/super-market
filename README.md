# Dine Market

A production-structured fashion e-commerce application built from the original
static Dine Market storefront. The legacy HTML/CSS/JS site is preserved in
[`legacy/`](./legacy) for reference.

**Stack:** React 19 + Vite + Tailwind CSS + Redux Toolkit + TanStack Query ·
Express + Neon PostgreSQL (`pg`) + JWT · Nodemailer (Gmail) · Cloudinary

---

## Features

### Storefront

- Editorial home page with hero, categories, promotions and featured products
- Collection pages for women, men, kids and the full catalogue
- Search, category, department, price, sale and stock filters with sorting and pagination
- Product detail pages with gallery, size/colour selection, stock state and related pieces
- Persistent cart (localStorage) with quantity limits, free-shipping progress and recommendations
- Checkout with delivery details, cash/card-on-delivery and stock-safe order placement
- Customer account area: profile editing, avatar upload, order history and order detail
- About, contact, shipping/returns, privacy and terms pages
- Responsive layout and mobile navigation

### Authentication

- Register, sign in, sign out and persistent JWT sessions
- Forgot/reset password flow (single-use, hashed, one-hour reset tokens)
- Protected customer routes and admin-only routes

### Admin dashboard

- Store overview: revenue, orders, customers, products, six-month sales chart,
  low-stock alerts, top products and recent orders
- Product management: create, edit, activate/deactivate, delete, image uploads,
  sizes, colours, pricing, stock and featured flags
- Order management: filter/search, view line items and update fulfilment status
- Contact messages from the storefront, with read/unread state

### Integrations

- **Email** via Nodemailer + Gmail app password. Without credentials, emails are
  written as HTML previews to `server/tmp/mail-previews` instead of failing.
- **Image uploads** via Cloudinary. Without credentials (or with
  `UPLOAD_MODE=local`), files are stored in `server/uploads` and served by Express.

---

## Requirements

- Node.js **20.19+** (Node 22/24 recommended)
- npm 10+
- A [Neon](https://neon.tech) PostgreSQL project and its pooled connection string

---

## Quick start

```bash
# 1. Install workspace dependencies
npm install

# 2. Create local environment config
#    Windows: Copy-Item server\.env.example server\.env
cp server/.env.example server/.env

# 3. Add your Neon pooled connection string to server/.env
#    DATABASE_URL=postgresql://user:password@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require

# 4. Create the schema and seed the catalogue
npm run seed

# 5. Start the API and Vite dev server together
npm run dev
```

Use the **pooled** connection string from the Neon dashboard for the API. The
server also creates any missing tables on startup and seeds the catalogue when
`SEED_ON_START=true`.

| Service | URL |
| --- | --- |
| Storefront | http://localhost:5173 |
| API | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

Vite proxies `/api` and `/uploads` to the API during development.

The first server start creates the PostgreSQL schema in Neon, seeds the
catalogue and demo orders, and creates the accounts below.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@dinemarket.com` | `Admin@123` |
| Customer | `customer@dinemarket.com` | `Customer@123` |

Override the admin credentials with `ADMIN_EMAIL` / `ADMIN_PASSWORD` in
`server/.env` before the first run. Admin routes are available at `/admin`.

### Useful scripts

Run from the repository root:

| Command | Description |
| --- | --- |
| `npm run dev` | Run API + client with hot reload |
| `npm run dev:server` | Run only the API (`nodemon`) |
| `npm run dev:client` | Run only the Vite client |
| `npm run build` | Build the React client into `client/dist` |
| `npm start` | Run Express in production mode (serves the built client) |
| `npm run seed` | Seed the database (idempotent; skips existing data) |
| `npm run preview` | Preview the built client with Vite |

### Reset the database

The data lives in your Neon project. To start fresh, run this in the Neon SQL
Editor (this deletes all application data):

```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

Then recreate the schema and seed data:

```bash
npm run seed
```

---

## Production build

```bash
npm run build
NODE_ENV=production npm start
```

Express serves `client/dist` and the API from one process. The client is
route-split, so storefront, account and admin pages load their own chunks on
demand. Before deploying:

1. Create `server/.env` from `server/.env.example`.
2. Set `DATABASE_URL` to the Neon pooled connection string.
3. Set a strong, unique `JWT_SECRET`.
4. Set `CLIENT_URL` to the public origin (for CORS and reset-password links).
5. Optionally configure Gmail and Cloudinary credentials.
6. Set `SEED_ON_START=false` after the first seed, especially if you run
   multiple server instances.
7. Run behind HTTPS (the auth token is stored in localStorage).

The server sets a Content Security Policy in production. If you add a new
third-party origin (fonts, analytics, image host), update the directives in
`server/src/app.js`.

---

## Configuration

All server environment variables are documented in
[`server/.env.example`](./server/.env.example). Defaults are development-safe
apart from `DATABASE_URL`, which is required:

- `DATABASE_URL` — Neon PostgreSQL pooled connection string
- `DATABASE_SSL=true` — required by Neon; set to `false` for local Postgres
- `DATABASE_POOL_MAX=10` — maximum pooled connections
- API port `5000`, client URL `http://localhost:5173`
- JWT expiry `7d`
- Free shipping from `$150`, otherwise `$9.99`
- Seed on start enabled
- Mail previews and local uploads when integrations are not configured

Upload modes:

| `UPLOAD_MODE` | Behaviour |
| --- | --- |
| `auto` (default) | Cloudinary when configured, otherwise local disk |
| `cloudinary` | Require Cloudinary; fail clearly if it is not configured |
| `local` | Always use `server/uploads` |

---

## Project structure

```text
.
├── client/                 React application
│   ├── public/assets/      Hero, promo and editorial images
│   └── src/
│       ├── api/            Axios API clients
│       ├── app/            Redux store
│       ├── components/     Layout, product, home, auth, admin and UI components
│       ├── features/       Auth, cart and UI slices
│       ├── hooks/          TanStack Query hooks
│       ├── pages/          Route pages (public, account, auth, admin)
│       ├── routes/         Route guards + session sync
│       └── utils/          Formatting, constants, class helpers
├── server/                 Express API
│   ├── src/
│   │   ├── config/         Environment configuration
│   │   ├── controllers/    HTTP handlers
│   │   ├── db/             PostgreSQL schema, pool and seed data
│   │   ├── middleware/     Auth, validation, uploads, rate limits, errors
│   │   ├── repositories/   PostgreSQL data access
│   │   ├── routes/         API routes
│   │   ├── services/       Email, uploads, templates
│   │   ├── utils/          Helpers and product query parsing
│   │   └── validators/     Zod request schemas
│   └── uploads/            Local uploads (gitignored, created on demand)
├── docs/
│   ├── API.md              API reference
│   └── progress/           Build progress and technical decisions
└── legacy/                 Original static site, preserved
```

---

## API

See [`docs/API.md`](./docs/API.md) for the full endpoint reference, request
bodies, query parameters and response shapes.

Responses use a consistent envelope:

```json
{ "success": true, "data": {}, "message": "Optional", "pagination": {} }
```

Errors return an appropriate HTTP status and:

```json
{ "success": false, "message": "Human-readable reason", "errors": [] }
```
