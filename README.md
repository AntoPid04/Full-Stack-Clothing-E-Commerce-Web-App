# Tic Tac — Full-Stack Clothing E-Commerce

A full-stack e-commerce web app for a fashion store: product catalogue with size/colour variants, server-side persistent cart, checkout with saved addresses, order lifecycle management, verified-purchase reviews and an admin back-office.

Built as a **REST API (Node.js + Express 5 + SQLite)** consumed by a **single-page app (Angular + Ionic)**. The UI and domain vocabulary are in Italian.

![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white)
![Ionic](https://img.shields.io/badge/Ionic-3880FF?logo=ionic&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?logo=jsonwebtokens&logoColor=white)

<!--
Add 2-3 screenshots or a short GIF here (catalogue, product detail, admin panel):
![Catalogue](docs/catalogue.png)
-->

## Features

**Customers**
- Registration and login with server-side validation (email format, password policy) and bcrypt-hashed passwords
- Browse the catalogue, filter by category, open a product page with **size × colour variants** and per-variant stock
- **Persistent cart** stored per user in the database (adding the same variant again increments its quantity)
- Checkout with **saved shipping addresses** (create / edit / delete)
- Order history and profile management (name, email, password change requiring the current password)
- **Verified-purchase reviews**: 1–5 stars, one review per product, allowed only after the order has been delivered
- Store locator map ([Leaflet](https://leafletjs.com/)), support and social pages

**Admin**
- Back-office with three sections: **Orders**, **Products**, **Categories**
- Create / edit products together with their variants; products are soft-deleted so past orders stay intact
- Move orders through the lifecycle `pending → confirmed → shipped → delivered` (or `cancelled`)

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Angular (standalone components, lazy-loaded routes, functional route guards), Ionic, TypeScript, RxJS, Leaflet, jwt-decode |
| Backend | Node.js, Express 5, `sqlite3` / `sqlite`, `jsonwebtoken`, `bcrypt`, `cors`, `dotenv` |
| Database | SQLite (9 tables, foreign keys enabled, `CHECK` / `UNIQUE` constraints) |
| Auth | JWT (1 h expiry) + role-based access control (`client` / `admin`) |

## Architecture

```mermaid
flowchart LR
    subgraph Frontend["Angular + Ionic SPA"]
        P[Pages<br/>lazy-loaded] --> S[Services<br/>auth · product · cart · order · review · address]
        G[Route guards<br/>authGuard · adminGuard] --> P
    end

    subgraph Backend["Express REST API"]
        R[Routes] --> M[Auth middleware<br/>JWT + isAdmin]
        M --> C[Controllers<br/>validation · business rules]
        C --> D[Models<br/>data access]
    end

    S -- "HTTP / JSON + Bearer token" --> R
    D --> DB[(SQLite)]
```

The backend follows a layered structure — **routes → middleware → controllers → models** — so HTTP concerns, business rules and SQL stay separated. On the frontend every API resource has its own injectable service, and pages are standalone components loaded lazily through the router.

### Data model

```mermaid
erDiagram
    users ||--o{ addresses : has
    users ||--o{ orders : places
    users ||--o{ cart : owns
    users ||--o{ reviews : writes
    categories ||--o{ products : groups
    products ||--o{ product_variants : "size / colour / stock"
    products ||--o{ reviews : receives
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "sold as"
    product_variants ||--o{ cart : "added as"
    product_variants ||--o{ order_items : "sold as"
```

## API overview

All routes are prefixed with `/api`. 🔒 = requires a valid JWT, 🛡️ = requires the `admin` role.

| Resource | Endpoints |
|---|---|
| **Auth** | `POST /auth/register` · `POST /auth/login` · 🔒 `GET /auth/profile` · 🔒 `PUT /auth/profile` |
| **Products** | `GET /products?category=` · `GET /products/:id` · 🛡️ `POST /products` · 🛡️ `PATCH /products/:id` · 🛡️ `DELETE /products/:id` |
| **Categories** | `GET /categories` · `GET /categories/:id` · 🛡️ `POST` · 🛡️ `PUT /:id` · 🛡️ `DELETE /:id` |
| **Cart** | 🔒 `GET /cart` · 🔒 `POST /cart` · 🔒 `PATCH /cart/:itemId` · 🔒 `DELETE /cart/:itemId` · 🔒 `DELETE /cart/clear` |
| **Addresses** | 🔒 `GET /addresses` · 🔒 `POST /addresses` · 🔒 `PUT /addresses/:id` · 🔒 `DELETE /addresses/:id` |
| **Orders** | 🔒 `POST /orders` · 🔒 `GET /orders/mine` · 🔒 `GET /orders/:id` · 🛡️ `GET /orders/all` · 🛡️ `PATCH /orders/:id/status` |
| **Reviews** | `GET /reviews/product/:productId` · 🔒 `GET /reviews/mine` · 🔒 `GET /reviews/can-review/:productId` · 🔒 `POST /reviews` · 🔒 `PUT /reviews/:id` · 🔒 `DELETE /reviews/:id` |

## Engineering highlights

- **Order snapshots.** Each order stores a copy of the shipping address and, per line item, the product name, size, colour and unit price at purchase time. Later edits or deletions in the catalogue never rewrite order history.
- **Transactional order creation.** The order header and all its items are inserted inside a `BEGIN … COMMIT / ROLLBACK` block, so an order is never left half-written. When ordering from the cart, prices are read from the catalogue, not from the client, and the cart is cleared afterwards.
- **Authorization on the server, not just the UI.** Route guards in Angular only improve UX; every protected endpoint re-checks the JWT and role. Order lookups also verify ownership (a customer gets `403` on someone else's order) and review edits are limited to the author or an admin.
- **Integrity enforced by the database.** Foreign keys are on (`PRAGMA foreign_keys = ON`), prices must be `>= 0`, quantities `> 0`, ratings between 1 and 5, `UNIQUE(user, product)` on reviews and `UNIQUE(user, product, variant)` on the cart, which powers the single-statement `INSERT … ON CONFLICT DO UPDATE` upsert.
- **Soft deletes.** Deleting a product sets `disponibile = 0` instead of removing the row, preserving referential integrity with past orders and reviews.
- **Idempotent bootstrap.** On first start the schema is created and the database is seeded with demo categories, products (with variants) and users, so the app is usable immediately.

## Getting started

**Prerequisites:** Node.js 20 LTS or newer and npm.

### 1. Backend

```bash
cd backendTicTac
npm install

# create a .env file with a secret for signing tokens
echo "JWT_SECRET=change-me-to-a-long-random-string" > .env

npm run dev          # nodemon, or: node server.js
```

The API listens on `http://localhost:3000`. On first launch it creates `db/database.sqlite` and seeds demo data (run the command from inside `backendTicTac`, since the DB path is relative).

### 2. Frontend

```bash
cd frontendTicTac
npm install
npm start            # or: ionic serve
```

Open the URL printed in the terminal (typically `http://localhost:4200`). The frontend expects the API at `http://localhost:3000`.

## Project structure

```
.
├── backendTicTac/
│   ├── server.js            # app bootstrap, CORS, route mounting
│   ├── db/db.js             # schema creation + seed data
│   ├── middleware/          # JWT verification, admin check
│   ├── routes/              # URL → controller mapping
│   ├── controllers/         # request validation and business rules
│   └── models/              # SQL queries / data access
└── frontendTicTac/
    └── src/app/
        ├── products/ · product-detail/ · carrello/ · checkout/
        ├── login/ · register/ · area-personale/ · admin/
        ├── negozio/ · assistenza/ · tiktok/
        ├── services/        # one HTTP service per API resource
        └── guards/          # authGuard, adminGuard
```

## Known limitations and roadmap

This project focuses on the core shop flow. Things I would tackle next:

- [ ] Automated tests (unit tests for controllers, API integration tests, e2e for checkout)
- [ ] Stock check and decrement inside the order transaction
- [ ] Re-validate prices server-side for every order payload
- [ ] Payment provider integration (e.g. Stripe)
- [ ] Move API base URL to Angular environment files and add a production config
- [ ] Pagination and search on the catalogue
- [ ] Hardening: `helmet`, rate limiting on auth routes, restricted CORS origins, refresh tokens
- [ ] Dockerfile / `docker-compose` and a CI pipeline (lint + test + build)

## Author

[@AntoPid04](https://github.com/AntoPid04)
