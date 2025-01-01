# Dine Market

A production-structured fashion e-commerce application built from the original
static Dine Market storefront. The legacy HTML/CSS/JS site is preserved in
[`legacy/`](./legacy) for reference.

**Stack:** React 19 + Vite + Tailwind CSS + Redux Toolkit + TanStack Query ·
Express + SQLite (better-sqlite3) + JWT · Nodemailer (Gmail) · Cloudinary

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

SQLite is embedded — no database server is required.

---

## Quick start

```bash
# 1. Install workspace dependencies
npm install

# 2. Optional: create local environment config
#    Windows: copy server\.env.example server\.env
cp server/.env.example server/.env

# 3. Start the API and Vite dev server together
npm run dev
```

| Service | URL |
| --- | --- |
| Storefront | http://localhost:5173 |
| API | http://localhost:5000/api |
| Health check | http://localhost:5000/api/health |

Vite proxies `/api` and `/uploads` to the API during development.

The first server start creates the SQLite database, seeds the catalogue and
demo orders, and creates the accounts below.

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

### Reset local data

The SQLite database lives at `server/data/dine-market.db`. To start fresh:

```bash
# stop the server first, then remove the database files and restart / seed
rm server/data/dine-market.db server/data/dine-market.db-shm server/data/dine-market.db-wal
npm run seed
```

On Windows, delete the same files with File Explorer or `Remove-Item` before
restarting the server.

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
2. Set a strong, unique `JWT_SECRET`.
3. Set `CLIENT_URL` to the public origin (for CORS and reset-password links).
4. Optionally configure Gmail and Cloudinary credentials.
5. Run behind HTTPS (the auth token is stored in localStorage).

The server sets a Content Security Policy in production. If you add a new
third-party origin (fonts, analytics, image host), update the directives in
`server/src/app.js`.

---

## Configuration

All server environment variables are documented in
[`server/.env.example`](./server/.env.example). Defaults are development-safe:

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
│   ├── data/               SQLite database (gitignored)
│   ├── src/
│   │   ├── config/         Environment configuration
│   │   ├── controllers/    HTTP handlers
│   │   ├── db/             Schema, connection and seed data
│   │   ├── middleware/     Auth, validation, uploads, rate limits, errors
│   │   ├── repositories/   SQLite data access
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
