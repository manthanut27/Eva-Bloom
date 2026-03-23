# 10 — Development Phases

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## Overview

| Phase | Name | Duration | Deliverable |
|-------|------|----------|-------------|
| 1 | Foundation | 1 week | Project runs locally, DB connected |
| 2 | Auth | 3–4 days | Login/register works end to end |
| 3 | Products | 1 week | Admin can create products, storefront shows them |
| 4 | Cart | 3–4 days | Add to cart, persist, view cart |
| 5 | Checkout & Payments | 1 week | Full purchase flow with Razorpay + COD |
| 6 | Customer Account | 4–5 days | Orders, wishlist, addresses, returns |
| 7 | Admin Dashboard | 1 week | Full admin operations |
| 8 | Polish & Search | 4–5 days | Search, emails, cron jobs, security |
| 9 | Launch Prep | 3 days | Deployment, DNS, production smoke test |

**Total estimated time:** ~7–8 weeks for a single developer

---

## Phase 1 — Foundation

**Goal:** Project scaffolded, database connected, health check responding.

### Tasks

#### Setup
- [ ] Run `setup.bat` to scaffold project structure
- [ ] Fill in `server/.env` with Supabase, Razorpay, Resend, Upstash keys
- [ ] Fill in `client/.env` with Supabase and Razorpay keys

#### Database
- [ ] Copy `schema.prisma` into `server/prisma/`
- [ ] Run `npx prisma generate`
- [ ] Run `npx prisma migrate dev --name init`
- [ ] Run post-migration SQL in Supabase SQL editor (GIN index + tsvector trigger)
- [ ] Verify all 16 tables visible in Prisma Studio (`npm run db`)

#### Backend
- [ ] Confirm `GET /api/health` returns 200
- [ ] Confirm DB connection succeeds on server start
- [ ] Test all config imports (db, redis, supabase, razorpay, resend)

#### Frontend
- [ ] Confirm `npm run dev` starts on port 5173
- [ ] Confirm Tailwind v4 styles are applying
- [ ] Confirm Supabase client initializes without errors

**Done when:** Both servers start cleanly, DB has 16 tables, health check passes.

---

## Phase 2 — Authentication

**Goal:** Customer can register, verify email, log in, and the JWT reaches the backend.

### Tasks

#### Backend
- [ ] `POST /api/auth/sync` — create user row on first Supabase login
- [ ] `auth.middleware.js` — verify JWT, attach `req.user`
- [ ] `rbac.middleware.js` — `requireRole()` blocks wrong roles
- [ ] Test: unauthenticated request to protected route → 401
- [ ] Test: customer hitting admin route → 403

#### Frontend
- [ ] `AuthContext.jsx` — Supabase session listening
- [ ] `Register.jsx` — email + password registration
- [ ] `Login.jsx` — email/password + Google OAuth button
- [ ] `ForgotPassword.jsx` — password reset email
- [ ] `ProtectedRoute.jsx` — redirect to login if no session
- [ ] `AdminRoute.jsx` — redirect to home if wrong role
- [ ] After login: call `/api/auth/sync` to ensure DB user row exists
- [ ] Axios interceptor — attach JWT to all API calls

**Done when:** Full auth cycle works. JWT verified on backend. Role blocking works.

---

## Phase 3 — Products & Categories

**Goal:** Admin can create products with variants and images. Storefront shows them.

### Tasks

#### Backend
- [ ] Category CRUD: `GET/POST/PATCH/DELETE /api/admin/categories`
- [ ] Product CRUD: `GET/POST/PATCH /api/admin/products`
- [ ] Variant management: add/edit variants per product
- [ ] Image upload: `POST /api/upload/image` → Supabase Storage
- [ ] Public product list: `GET /api/products` with filters + pagination
- [ ] Public product detail: `GET /api/products/:slug`
- [ ] Test: create product → appears in public list

#### Frontend — Admin
- [ ] `admin/Products.jsx` — product list table with shadcn DataTable
- [ ] `admin/ProductForm.jsx` — create/edit form with Zod validation
- [ ] Multi-image upload with preview + sort order
- [ ] Variant management UI (add/remove variants)

#### Frontend — Customer
- [ ] `customer/Shop.jsx` — product grid with filter sidebar
- [ ] `components/product/ProductCard.jsx`
- [ ] `components/product/ProductGrid.jsx`
- [ ] `customer/ProductDetail.jsx` — gallery, variant picker, stock badge
- [ ] `customer/Home.jsx` — featured products + category grid

**Done when:** Admin creates a product. Customer sees it on the storefront. Filters work.

---

## Phase 4 — Cart

**Goal:** Customer can add items to cart, view cart, update quantities, and cart persists.

### Tasks

#### Backend
- [ ] `POST /api/cart` — add/upsert cart item (check stock)
- [ ] `GET /api/cart` — fetch cart with current prices from DB
- [ ] `PATCH /api/cart/:itemId` — update quantity
- [ ] `DELETE /api/cart/:itemId` — remove item
- [ ] Redis: write on add, read on GET, delete on order placed
- [ ] DB fallback: if Redis miss, load from `cart_items` table

#### Frontend
- [ ] `cartStore.js` (Zustand) — local cart state
- [ ] `useCart.js` hook — sync with backend
- [ ] `components/cart/CartDrawer.jsx` — slide-out cart panel
- [ ] `components/cart/CartItem.jsx` — item with qty controls
- [ ] `customer/Cart.jsx` — full cart page
- [ ] Cart count badge on navbar icon

**Done when:** Add to cart works. Cart persists on refresh. Qty update and remove work.

---

## Phase 5 — Checkout & Payments

**Goal:** Full purchase flow — Razorpay payment and COD both work end to end.

### Tasks

#### Backend
- [ ] `POST /api/orders` — validate cart, apply coupon, create order, create Razorpay order
- [ ] `POST /api/payments/verify` — HMAC signature check, confirm order
- [ ] `POST /api/payments/cod` — create COD order
- [ ] `POST /api/payments/webhook` — Razorpay webhook fallback
- [ ] `inventory.service.js` — atomic stock deduction
- [ ] `coupon.service.js` — full validation + used_count increment
- [ ] `email.service.js` — OrderConfirmed email via Resend
- [ ] Order confirmation email sends on payment success

#### Frontend
- [ ] `customer/Checkout.jsx` — address picker, coupon input, payment method
- [ ] `components/checkout/AddressPicker.jsx`
- [ ] `components/checkout/CouponInput.jsx` — real-time validation
- [ ] `lib/razorpay.js` — open Razorpay modal helper
- [ ] `customer/OrderSuccess.jsx` — confirmation page with order number
- [ ] Handle payment failure with retry option

**Done when:** Razorpay test payment succeeds. Order appears in DB. Email received. COD order created. Stock decremented.

---

## Phase 6 — Customer Account

**Goal:** Customer can view orders, manage addresses, wishlist, and raise returns.

### Tasks

#### Backend
- [ ] `GET /api/orders` — own order list
- [ ] `GET /api/orders/:id` — order detail
- [ ] Address CRUD: `GET/POST/PATCH/DELETE /api/users/addresses`
- [ ] Wishlist: `GET/POST/DELETE /api/wishlists`
- [ ] Wishlist share: `POST /api/wishlists/share` → generate token
- [ ] Public wishlist: `GET /api/wishlists/public/:token`
- [ ] Returns: `POST /api/returns`
- [ ] Reviews: `POST /api/reviews` (verified buyer check)

#### Frontend
- [ ] `customer/OrderHistory.jsx` — paginated order list
- [ ] `customer/OrderDetail.jsx` — timeline, items, tracking number
- [ ] `customer/Wishlist.jsx` — saved items + share button
- [ ] `customer/WishlistPublic.jsx` — public view (no login needed)
- [ ] `customer/Addresses.jsx` — address book management
- [ ] `customer/Returns.jsx` — return request form + status list
- [ ] `customer/Profile.jsx` — edit name, phone

**Done when:** Customer views their orders, shares wishlist, raises a return.

---

## Phase 7 — Admin Dashboard

**Goal:** Admin has full control — products, orders, returns, coupons, reviews, users.

### Tasks

#### Backend
- [ ] `GET /api/admin/orders` — with filters (status, date, payment method)
- [ ] `PATCH /api/admin/orders/:id/status` — update status + trigger email
- [ ] `GET/POST/PATCH /api/admin/coupons`
- [ ] `GET/POST /api/admin/returns/:id/approve`
- [ ] `POST /api/admin/returns/:id/reject`
- [ ] Razorpay Refund API call on return approval
- [ ] Stock restoration on return approval
- [ ] `GET/PATCH /api/admin/reviews` — moderation
- [ ] `GET/PATCH /api/admin/customers` — ban/unban
- [ ] `GET /api/admin/audit-logs`
- [ ] `auditLog.middleware.js` — auto-log all admin mutations

#### Frontend
- [ ] `admin/Dashboard.jsx` — stats cards (total orders, revenue, pending orders)
- [ ] `admin/Orders.jsx` — filterable order list
- [ ] `admin/OrderDetail.jsx` — status update form + tracking number
- [ ] `admin/Returns.jsx` — approve/reject UI
- [ ] `admin/Coupons.jsx` — create/edit coupons
- [ ] `admin/Reviews.jsx` — approve/reject reviews
- [ ] `admin/Customers.jsx` — customer list + ban toggle
- [ ] `admin/AuditLogs.jsx` — read-only paginated log

**Done when:** Admin manages a full order lifecycle. Return triggers refund. Audit log records all actions.

---

## Phase 8 — Polish, Search & Background Jobs

**Goal:** Search works. Emails all trigger. Cron jobs run. Security is tight.

### Tasks
- [ ] `search.service.js` — full-text search via tsvector query
- [ ] Confirm GIN index is in place and search returns ranked results
- [ ] All 6 email templates built in React Email and tested
- [ ] `abandonedCart.job.js` — cron runs every 60 min, email sends
- [ ] `lowStock.job.js` — cron runs daily, email sends to admin
- [ ] Rate limiter tuning — auth routes: 10/15min, API: 100/min
- [ ] CORS final config — production domain whitelisted
- [ ] Helmet config review — CSP headers
- [ ] Input sanitization verified on all user-submitted text fields
- [ ] GitHub Actions CI/CD workflows set up

**Done when:** Search returns relevant results. All emails trigger correctly. Crons work. Security audit passes.

---

## Phase 9 — Launch Preparation

**Goal:** Everything works on the production domain with real keys.

### Tasks
- [ ] Purchase and configure custom domain
- [ ] Set up Cloudflare — point DNS to Vercel
- [ ] Configure Vercel production deployment with custom domain
- [ ] Configure Render production service with auto-deploy
- [ ] Set all production environment variables (Vercel + Render dashboards)
- [ ] Switch Razorpay from test mode to live mode — update key IDs
- [ ] Run `npx prisma migrate deploy` on production DB
- [ ] Seed initial data: admin user, root categories
- [ ] Enable Supabase RLS policies on production project
- [ ] Full smoke test: register → browse → add to cart → checkout → verify email

### Pre-Launch Smoke Test Checklist
- [ ] Register new account → verify email arrives
- [ ] Browse products → filters work
- [ ] Add to cart → cart persists on refresh
- [ ] Apply coupon code → discount shows
- [ ] Complete Razorpay payment (live mode, small amount)
- [ ] Order confirmation email received
- [ ] Admin sees new order in dashboard
- [ ] Admin updates status to Dispatched → customer email sent
- [ ] Customer raises return → admin approves → refund confirmed

**Done when:** All smoke test items pass on production domain.

---

## Phase 2 Roadmap (Post-Launch)

| Feature | Priority | Notes |
|---------|----------|-------|
| GST invoice generation | High | Once GSTIN registered — PDFKit |
| Shiprocket API | High | Replace manual courier booking |
| WhatsApp notifications | Medium | Twilio or Interakt |
| PWA implementation | Medium | Service worker + installable |
| Sentry error monitoring | Medium | Production error tracking |
| Live metal price feed | Medium | goldapi.io free tier |
| SMS notifications | Low | Twilio |

## Phase 3 Roadmap

| Feature | Priority | Notes |
|---------|----------|-------|
| A/B testing | Medium | After traffic data available |
| Loyalty points system | Medium | Needs order history baseline |
| Cloudinary migration | Low | When Supabase Storage limits approached |
| Algolia search | Low | When catalog > 5,000 products |

## Phase 4 Roadmap

| Feature | Priority | Notes |
|---------|----------|-------|
| React Native app | Medium | After PWA adoption measured |
| Virtual try-on AR | Low | Specialist SDK evaluation needed |
| Multi-language | Low | If Tier 2/3 expansion confirmed |
