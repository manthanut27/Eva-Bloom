# 04 — System Architecture

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## 1. Architecture Overview

Eva Bloom uses a three-tier architecture:

```
┌─────────────────────────────────────────────────────────┐
│                     CLOUDFLARE                          │
│              DNS + DDoS + CDN + SSL                     │
└───────────────────┬──────────────────┬──────────────────┘
                    │                  │
          ┌─────────▼──────┐  ┌────────▼────────┐
          │    VERCEL      │  │     RENDER      │
          │  React + Vite  │  │ Node.js Express │
          │   (Frontend)   │  │   (Backend API) │
          └────────────────┘  └────────┬────────┘
                                       │
               ┌───────────────────────┼──────────────────┐
               │                       │                  │
     ┌─────────▼──────┐    ┌───────────▼──────┐  ┌───────▼───────┐
     │   SUPABASE     │    │  UPSTASH REDIS   │  │   SERVICES    │
     │  PostgreSQL    │    │  Cart + Cache    │  │ Razorpay      │
     │  Auth          │    │  Rate limiting   │  │ Resend Email  │
     │  Storage       │    └──────────────────┘  └───────────────┘
     └────────────────┘
```

**Pattern:** Client SPA → REST API → PostgreSQL + Redis
**No SSR** — pure client-side React. SEO handled via meta tags + sitemap.xml.

---

## 2. Component Map

| Layer | Technology | Hosted On | Purpose |
|-------|-----------|-----------|---------|
| Frontend | React 18 + Vite 5 | Vercel | Customer storefront + Admin dashboard SPA |
| Backend API | Node.js 20 + Express 4 | Render | REST API — all business logic |
| Primary DB | PostgreSQL 15 (Supabase) | Supabase cloud | Persistent data store — all 16 tables |
| Auth | Supabase Auth | Supabase cloud | JWT issuance, OAuth, email verification |
| File Storage | Supabase Storage | Supabase cloud | Product images, review photos |
| Cache | Redis (Upstash) | Upstash serverless | Cart cache, rate limit counters |
| Email | Resend + React Email | Resend cloud | Transactional email delivery |
| Payments | Razorpay | Razorpay cloud | Payment processing and refunds |
| CDN / DNS | Cloudflare | Cloudflare cloud | DDoS protection, DNS, free SSL |
| CI/CD | GitHub Actions | GitHub | Automated test + deploy pipeline |

---

## 3. Frontend Architecture

### Stack
- React 18 with concurrent features
- Vite 5 — build tool and dev server
- Tailwind CSS v4 — `@tailwindcss/vite` plugin (no config file)
- Framer Motion — page transitions and micro-animations
- React Router DOM v6 — client-side routing
- shadcn/ui — accessible base components for admin
- Zustand — lightweight global state for cart
- React Query (@tanstack/react-query) — server state, caching, refetching
- React Hook Form + Zod — form handling and validation
- Axios — HTTP client with JWT interceptor

### State Management Strategy

| State Type | Solution | Reason |
|------------|----------|--------|
| Auth state | Supabase Auth + React Context | Single source of truth for session |
| Cart state | Zustand store + API sync | Fast local updates, persisted to backend |
| Server data | React Query hooks | Automatic caching, background refresh |
| UI state | Local useState/useReducer | Modals, filters, forms — no global needed |

### API Communication
All backend calls go through `src/lib/axios.js` — a centralized Axios instance that:
- Attaches Supabase JWT to every request via request interceptor
- Handles 401 responses globally by redirecting to `/login`
- Formats all errors consistently for toast notifications

---

## 4. Backend Architecture

### Layer Separation (MVC + Services)

```
Request
  ↓
Routes (src/routes/)          — URL + HTTP verb only
  ↓
Middleware chain               — auth → rbac → validate → rate limit
  ↓
Controllers (src/controllers/) — req/res handling only
  ↓
Services (src/services/)       — all business logic, no HTTP objects
  ↓
Prisma / Redis / External APIs
  ↓
Response
```

**Rule:** Services receive plain data, return plain data. No `req`, `res`, or `next` inside a service. This makes services independently testable and reusable across controllers and cron jobs.

### Middleware Chain (in order)

```
1. helmet()                    — secure HTTP headers
2. cors()                      — origin whitelist check
3. express-rate-limit          — per-IP throttling
4. express.json()              — body parsing
5. auth.middleware.js          — JWT verification (protected routes)
6. rbac.middleware.js          — role check (admin routes)
7. validate.middleware.js      — Zod schema validation (mutation routes)
8. [controller]                — business logic
9. errorHandler.middleware.js  — catch all errors, format response
```

### Config Singletons (`src/config/`)
- `db.js` — Prisma client (singleton, prevents hot-reload duplication)
- `redis.js` — Upstash Redis client
- `supabase.js` — Supabase Admin SDK (service role, server-side only)
- `razorpay.js` — Razorpay instance
- `resend.js` — Resend email client

---

## 5. Authentication & Authorization Flow

```
1. User logs in via Supabase Auth (email/password or Google OAuth)
2. Supabase issues a signed JWT (contains supabase uid + metadata)
3. Frontend stores JWT in Supabase session (memory — NOT localStorage)
4. Every API request: Authorization: Bearer <jwt>
5. auth.middleware.js calls supabase.auth.getUser(token)
6. Verified uid → lookup user row in our DB (has role field)
7. req.user = dbUser (attached for downstream use)
8. rbac.middleware.js checks req.user.role against required roles
9. Admin routes: ADMIN or STAFF only
10. Audit log routes: ADMIN only
```

### Role Definitions

| Role | Can Access |
|------|-----------|
| CUSTOMER | Storefront, cart, own orders, own profile, wishlist |
| STAFF | All above + admin order list, update order status |
| ADMIN | Full access including product CRUD, users, audit logs |

---

## 6. Payment Architecture

### Razorpay Online Payment Flow

```
1. Customer clicks Pay
2. Frontend → POST /api/orders (create order in DB, status=PENDING)
3. Backend → Razorpay API (create Razorpay order) → get razorpay_order_id
4. Backend → save to payments table, return razorpay_order_id to frontend
5. Frontend → open Razorpay modal with order_id
6. Customer pays → Razorpay returns payment_id + signature
7. Frontend → POST /api/payments/verify
8. Backend → verify HMAC signature with RAZORPAY_KEY_SECRET
9. Valid: order status=CONFIRMED, payment_status=PAID
10. Stock deducted, notification created, confirmation email sent
11. Razorpay webhook fires as async fallback to step 9
```

### COD Flow

```
1. Customer selects COD → POST /api/payments/cod
2. Order created: payment_method=COD, payment_status=PENDING
3. Admin manually confirms cash on delivery
4. Admin marks payment_status=PAID in dashboard
```

### Refund Flow

```
1. Admin approves return in dashboard
2. Backend → Razorpay Refund API (payment_id, amount)
3. Razorpay returns refund_id
4. payments.refund_id saved, return.status=REFUNDED
5. Stock quantity restored atomically
6. Refund confirmation email sent to customer
```

---

## 7. Caching Strategy

| Data | Cache | TTL | Invalidation Trigger |
|------|-------|-----|---------------------|
| Cart items | Redis (Upstash) | 7 days | Order placed / item removed |
| Rate limit counters | Redis (Upstash) | 1 min window | Auto TTL expiry |
| Sessions | Supabase Auth (managed) | 1 hour + refresh | Logout |

---

## 8. Infrastructure & Environments

### Environments

| Env | Frontend | Backend | Database |
|-----|---------|---------|----------|
| Development | localhost:5173 | localhost:3000 | Supabase dev project |
| Staging | Vercel preview URL | Render preview service | Supabase staging |
| Production | Vercel + custom domain | Render production | Supabase production |

### Environment Variables

**Backend (`server/.env`)**
```
DATABASE_URL          — Supabase pooler connection (port 6543)
DIRECT_URL            — Supabase direct connection (port 5432, migrations only)
SUPABASE_URL          — Supabase project URL
SUPABASE_SERVICE_ROLE_KEY — Admin SDK key (never expose to frontend)
RAZORPAY_KEY_ID       — Razorpay public key
RAZORPAY_KEY_SECRET   — Razorpay secret key
RESEND_API_KEY        — Resend email API key
EMAIL_FROM            — Sender email address
UPSTASH_REDIS_REST_URL    — Upstash Redis URL
UPSTASH_REDIS_REST_TOKEN  — Upstash Redis token
PORT                  — Server port (default 3000)
NODE_ENV              — development / production
FRONTEND_URL          — For CORS whitelist
JWT_SECRET            — For custom token signing
```

**Frontend (`client/.env`)**
```
VITE_API_URL              — Backend API base URL
VITE_SUPABASE_URL         — Supabase project URL
VITE_SUPABASE_ANON_KEY    — Supabase anon/public key
VITE_RAZORPAY_KEY_ID      — Razorpay public key (for checkout modal)
```

---

## 9. Security Architecture

| Threat | Mitigation |
|--------|-----------|
| Brute force login | express-rate-limit: 10 attempts / 15 min on auth routes |
| XSS via user content | sanitize-html (server) + DOMPurify (client) |
| CSRF | SameSite cookie + CORS origin whitelist |
| SQL injection | Prisma parameterized queries — no raw SQL with user input |
| Payment tampering | HMAC signature verification on every Razorpay callback |
| Unauthorized admin | JWT verify + RBAC middleware on every admin route |
| Data enumeration | UUID primary keys — not guessable sequential IDs |
| Sensitive data exposure | Helmet.js headers + HTTPS via Cloudflare |
| DDoS | Cloudflare in front of Vercel and Render |
| Secrets in code | .env files + .gitignore + Vercel/Render env dashboards |
