# Smoke House — Storefront & Inventory Management

A responsive full-stack storefront case study by **Rizwan Memon**, built to replace a manually maintained retail catalogue with a searchable product catalogue and an owner-controlled inventory dashboard.

This is a **sanitized public portfolio edition** of the project. The code is adapted from the production application; the seed catalogue, prices, and images are synthetic placeholders. No production connection, customer data, order fulfillment, payment details, or real stock is included.

## Project overview

| Area | Implementation |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, Lucide icons |
| Data layer | Supabase REST API, PostgreSQL JSONB catalogue |
| Authentication | Supabase Auth email/password and owner allowlist |
| Authorization | PostgreSQL row-level security (RLS) with public catalogue read and owner-only insert/update |
| Hosting | Netlify-compatible static build |
| Testing | Node.js test runner, mocked authorization and data-sanitization tests |

## Features

- Responsive catalogue with categories, collections, search, sorting and stock filtering.
- Product variants and variant-specific pricing.
- Shopping cart with quantity editing, totals and a session-only demo checkout.
- Owner dashboard: product CRUD, stock toggles, price editing, sections/collections, image uploads, and catalogue sync.
- Cloud catalogue retrieval with local fallback.
- Client-side image resizing/compression.
- Secure owner sign-in: no shared admin PIN, no service-role key in client code, and short-lived access tokens held in memory.

## Run locally

Requires Node.js 24 (or a compatible Vite-supported Node.js release) and npm.

```bash
git clone https://github.com/Rizwan767/smoke-house-portfolio.git
cd smoke-house-portfolio
npm ci
npm run dev
```

Open the localhost URL printed by Vite. The catalogue and cart work immediately without any database configuration.

```bash
npm test       # mocked security and catalogue tests
npm run build  # production bundle in dist/
npm run preview
```

## Architecture

```mermaid
flowchart TD
    A[React storefront] --> B[ShopContext]
    C[Owner dashboard] --> B
    B --> D[Browser cache / fallback seed]
    B --> E[Supabase REST service]
    C --> F[Supabase Auth]
    F --> G[Short-lived owner token]
    G --> E
    E --> H[PostgreSQL smokehouse_store]
    H --> I[Row-level security policies]
    I --> J[Owner allowlist / public reads]
```

## Try the authenticated dashboard (optional)

1. Create a **separate development Supabase project**, not a live business database.
2. Create and verify a test owner account in Supabase Authentication.
3. Copy the SQL migration in `supabase/migrations/` into the Supabase SQL Editor. Replace `owner@example.com` with your verified test owner email before running it. The migration fails safely if the verified account cannot be found.
4. Copy `.env.example` to `.env.local`, set your own project URL and browser-safe anon key, and restart Vite. Never use a service-role or secret key in a Vite environment variable.
5. Open the lock icon or `#admin` and sign in. Save a sample product to initialize the cloud catalogue.

Anonymous visitors can read the catalogue only. Authenticated non-owners cannot write. The SQL policy is the authority; hiding controls in the browser is not a security boundary. The mock tests exercise client-side behavior; live RLS should be integration-tested against your separate project.

## Repository structure

```text
src/
  components/       Storefront, product cards, cart and owner dashboard
  context/          Shared catalogue and cart state
  data/             Synthetic catalogue seed and public settings
  services/         Supabase authentication, REST sync, public settings filter
  utils/            Client-side image processing
supabase/
  migrations/       Catalogue schema, owner allowlist and RLS policies
tests/              Automated authorization tests
netlify.toml        Static deployment configuration
```

## Scope and next steps

The public edition deliberately uses placeholder images, demo order previews and a single JSONB catalogue record rather than exposing actual customer or business data. It is not a transactional e-commerce service. A larger implementation could normalize products/variants into relational tables, use object storage for images and introduce server-validated order management, database-level integration tests and end-to-end tests.

**Author:** Rizwan Memon · [GitHub profile](https://github.com/Rizwan767)

**Original production deployment:** [smoke-house77.netlify.app](https://smoke-house77.netlify.app/) (separate from the public demo source).
