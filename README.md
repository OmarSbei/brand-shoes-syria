# Brand Shoes Syria — براند شوز

Premium bilingual (Arabic / English) e-commerce website for **Brand Shoes Syria**, Damascus.
Customers browse the catalogue, add items to a cart, and send an order request through WhatsApp.
The store owner manages everything from a protected admin panel (`/admin`).

- **Stack:** Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion
- **Database:** PostgreSQL (Drizzle ORM). Locally it runs an embedded Postgres database (`.pgdata`). In production set `DATABASE_URL` (for example Supabase Postgres).
- **Auth:** server-side sessions, bcrypt password hashing, HTTP-only cookies, rate-limited login, CSRF-safe Server Actions.
- **Images:** uploaded from the admin panel. Stored on the server disk (`public/uploads`) by default, or in Supabase Storage when configured.

---

## 1. Quick start (local)

Requirements: Node.js 20+ (tested on Node 24).

```bash
npm install
cp .env.example .env.local     # then edit values (see below)
npm run db:migrate             # create tables
npm run db:seed                # default settings, branches, categories
npm run db:seed -- --with-samples   # optional demo products (no photos)
npm run create-admin           # create the admin account from env values
npm run dev                    # http://localhost:3000
```

The local `.env.local` already contains working values:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (used in canonical URLs, sitemap, Open Graph) |
| `AUTH_SECRET` | Random secret string (32+ chars) |
| `DATABASE_URL` | Empty = embedded local Postgres (`.pgdata`). Set for production Postgres. |
| `ADMIN_USERNAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used by `npm run create-admin` |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_STORAGE_BUCKET` | Optional cloud image storage |

**Change the admin password** after first login (Admin → Settings → Change password).

### Demo products
`npm run db:seed -- --with-samples` adds 8 placeholder products (SKU `SAMPLE-xxx`, no photos).
They exist only so the catalogue, filters and cart can be tested. Delete or edit them in the admin panel.

---

## 2. Admin panel

- URL: `/admin` (redirects to `/admin/login` when not signed in)
- Sections: Dashboard, Products, Add Product, Categories, Inventory, Orders, Website Content, Branches, Settings, Logout
- Publishing a product makes it appear immediately in All Products, its category, New Arrivals (if marked), Featured (if marked), search and the sitemap. No code change or redeploy is needed.
- **Product photos:** upload JPG / PNG / WEBP (max 8 MB) per product. Until a photo is added, an empty styled image slot is shown on the store.
- **Website Content:** announcement bar, hero headline/text/image, editorial banner, About text, contact details, opening hours, social links, logo image, footer text, exchange policy — all in English and Arabic.
- **Logo:** the site currently shows a temporary typographic wordmark (not the official logo). Upload the real logo in Admin → Website Content → "Logo image".

---

## 3. How ordering works

1. Customer selects size (and color) on the product page and adds to cart. Cart is saved in the browser (localStorage).
2. Checkout form: name, phone, branch, optional notes.
3. The site opens WhatsApp click-to-chat to the selected branch:
   - Al Rawda → +963933416107
   - Al Mohafazah → +963995882417
4. The message contains customer, phone, branch, products (size, color, quantity, price), subtotal and notes, in the selected language.
5. A copy of the request is saved in Admin → Orders. The order is **not** confirmed until the store replies. The cart is not cleared automatically.

No online payment is processed.

---

## 4. Security notes

- Passwords are hashed with bcrypt (cost 12). Admin accounts are created only from the server (`npm run create-admin`) — never in frontend code.
- Sessions: random 256-bit token, only its SHA-256 hash is stored, HTTP-only + SameSite=Lax cookie, 8-hour expiry, `Secure` in production (HTTPS required).
- Every admin Server Action and upload re-checks the session on the server.
- Failed logins are rate limited per IP + identifier (5 attempts → 15-minute lock).
- Order API validates all fields with Zod and has a small rate limiter.
- Uploads are validated by magic bytes (JPG/PNG/WEBP only) and size (8 MB max).
- All database queries are parameterised (Drizzle ORM); JSON-LD is escaped.

---

## 5. Production deployment

1. **Database:** create a PostgreSQL database (Supabase, Neon, Railway, etc.) and set `DATABASE_URL` (add `?sslmode=require` if needed).
2. **Environment variables:** set `NEXT_PUBLIC_SITE_URL` (your HTTPS domain), `AUTH_SECRET` (long random string), `DATABASE_URL`, and optionally the Supabase Storage variables.
3. **Migrate + seed + admin:**
   ```bash
   npm run db:migrate
   npm run db:seed
   ADMIN_USERNAME=... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run create-admin
   ```
4. **Image storage (important):** most hosts have an ephemeral disk. Configure Supabase Storage:
   - Create a **public** bucket (default name `product-images`).
   - Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`.
   - Without these, uploads go to `public/uploads`, which needs a persistent disk (VPS / Docker volume).
5. **Build and run:**
   ```bash
   npm run build
   npm run start
   ```
   Any Node.js host works (VPS, Railway, Render, Fly.io). The site must be served over HTTPS so the secure admin cookie works.
6. **Post-launch checklist:**
   - Replace sample products with the real catalogue and upload photos.
   - Upload the official logo.
   - Confirm opening hours and update "Opening hours" + "Opening hours note" in Website Content.
   - Set `NEXT_PUBLIC_SITE_URL` to the final domain and submit `/sitemap.xml` to Google Search Console.

---

## 6. Project structure

```
src/
  app/
    page.tsx                 Homepage (hero, categories, featured, editorial, new arrivals, why, locations, social)
    shop/                    All products with filters/search/sort
    category/[slug]/         Category collection pages
    new-arrivals/            New arrivals page
    product/[slug]/          Product details + gallery + related + JSON-LD
    cart/ checkout/          Cart and WhatsApp checkout
    locations/ about/        Branches, About + FAQ
    privacy/ terms/ exchange-policy/
    admin/                   Protected admin panel (login is outside the protected group)
    api/orders/              Saves a copy of each order request
    sitemap.ts robots.ts opengraph-image.tsx
  components/                UI, providers (language, theme, cart), admin managers
  db/                        Drizzle schema + SQL migrations
  lib/                       Queries, auth, storage, validation, i18n dictionary, WhatsApp builder
scripts/                     migrate, seed, create-admin
```
