# Eva Bloom — Project Status
Last updated: 29 March 2026

---

## HOW THE APP WORKS (Simple Explanation)

```
User opens browser
      ↓
React Frontend (localhost:5173)
      ↓  sends API requests
Express Backend (localhost:3000)
      ↓  reads/writes data
PostgreSQL Database (Supabase)
```

- **Frontend** = what users see (React, in `client/` folder)
- **Backend** = server that handles logic (Node.js, in `server/` folder)
- **Database** = stores all data (PostgreSQL via Supabase)
- **Redis** = fast temporary storage for cart data
- **Razorpay** = handles payments
- **Supabase Auth** = handles Google login
- **Resend** = handles outgoing transactional emails
- **React Email / Babel** = dynamic HTML email template generation
- **Cron** = background jobs for automated tasks
- **Sentry** = error monitoring and performance tracking

---

## PAGES — What's Done & What's Left

### 🌐 Public (anyone can see)

| Page | URL | Status | Notes |
|------|-----|--------|-------|
| Home | `/` | ✅ Done | Landing page |
| Shop | `/shop` | ✅ Done | Shows all products from database |
| Product Detail | `/product/:name` | ✅ Done | Shows product, variants, add to cart |
| Shared Wishlist | `/wishlist/:token` | ⚠️ Not wired | Page exists, needs API connection |

### 🔐 Login / Signup

| Page | URL | Status | Notes |
|------|-----|--------|-------|
| Login | `/login` | ✅ Done | Email+password & Google login. Auto-redirects if already logged in |
| Register | `/register` | ✅ Done | Creates account. Auto-redirects if already logged in |
| Forgot Password | `/forgot-password` | ❌ Not done | Page exists but does nothing |
| Google Callback | `/auth/callback` | ✅ Done | Handles Google login redirect |

### 👤 My Account (must be logged in)

| Page | URL | Status | Notes |
|------|-----|--------|-------|
| Profile Settings | `/account/profile` | ✅ Done | Edit name, phone. See stats. Avatar Photo Upload. Delete account |
| Cart | `/cart` | ✅ Done | Shows cart items, remove, update quantity |
| Checkout | `/checkout` | ✅ Done | Select address, pay with Razorpay or Cash on Delivery |
| Order Success | `/order-success` | ✅ Done | Confirmation page after payment |
| Order History | `/account/orders` | ⚠️ Not wired | Page exists but shows no real data |
| Order Detail | `/account/orders/:id` | ⚠️ Not wired | Page exists but shows no real data |
| My Wishlist | `/account/wishlist` | ⚠️ Not wired | Page exists but shows no real data |
| Saved Addresses | `/account/addresses` | ✅ Done | Add, edit, delete addresses |
| My Returns | `/account/returns` | ⚠️ Not wired | Page exists but shows no real data |

### 🛠️ Admin Panel (admin only)

| Page | URL | Status | Notes |
|------|-----|--------|-------|
| Dashboard | `/admin/dashboard` | ✅ Done | Live stats, low stock alerts, Recharts trends |
| Products List | `/admin/products` | ✅ Done | Full CRUD and soft delete |
| Add Product | `/admin/products/new` | ✅ Done | Product & variant creation logic |
| Edit Product | `/admin/products/:id/edit` | ✅ Done | Full edit functionality |
| All Orders | `/admin/orders` | ✅ Done | Aggregated list with sorting/filtering |
| Order Detail | `/admin/orders/:id` | ✅ Done | Status updates and tracking input |
| Return Requests | `/admin/returns` | ✅ Done | Approvals atomic restore inventory |
| Coupons | `/admin/coupons` | ✅ Done | Manage discount codes |
| Review Moderation | `/admin/reviews` | ✅ Done | Approve/reject review moderation |
| Customers | `/admin/customers` | ✅ Done | Ban/Unban capabilities |
| Audit Logs | `/admin/audit-logs` | ✅ Done | Read-only security audit log |

---

## FEATURES — What Works

### ✅ Authentication (Login System)
- [x] Register with email and password
- [x] Login with email and password
- [x] Login with Google
- [x] Stay logged in after page refresh (auto-login)
- [x] Logout (clears session everywhere)
- [x] Passwords are hashed (bcrypt)
- [x] Token stored in secure HttpOnly cookie
- [ ] Forgot Password email (not done)

### ✅ Shopping
- [x] Browse products (filtered by category, sort by price/rating/newest)
- [x] View product with variants (metal color, size)
- [x] Add to cart (synced with database)
- [x] Update cart quantity & Remove items

### ✅ Checkout & Payment
- [x] Load your saved addresses at checkout
- [x] Pay with Razorpay (card/UPI/netbanking)
- [x] Pay with Cash on Delivery
- [x] Automated Order creation & inventory deduction
- [ ] Coupon code input (frontend missing)

### ✅ Profile
- [x] View and edit your name and phone number
- [x] Upload Avatar directly to Supabase storage bucket
- [x] See your account stats (total orders, wishlist items, etc.)
- [x] Change password (for email users only)
- [x] Manage notification preferences (toggle email alerts)
- [x] Sign out / Delete account

### ✅ Admin Operations
- [x] Full RBAC (Role-Based Access Control) for Staff/Admin
- [x] Dashboard with realtime data and charts
- [x] Product inventory and variant management
- [x] Automated Audit Logging for critical actions
- [x] Refund & Return lifecycle logic

### ✅ Email Notifications
- [x] Integrated Resend with robust `@react-email/render` JSX compilation.
- [x] Order Confirmed emails dispatch automatically (COD & Razorpay).
- [x] Order Dispatched emails dispatch triggered by Admin status updates including tracking references.

### ✅ Background Jobs
- [x] Abandoned cart reminders running automatically via node-cron
- [x] Low-stock alerts sent to admin daily

### ✅ Database & Security
- [x] Products seeded (8 products, 4 categories)
- [x] Passwords hashed with bcrypt
- [x] JWT tokens expire after 7 days
- [x] Secure cookie (XSS-safe) & Rate limiting
- [x] Input sanitization & CORS setup
- [x] PostgreSQL full-text search for powerful product queries
- [x] Sentry integration for production error logging

---

## WHAT'S LEFT TO BUILD

### 🔴 High Priority (major features missing)

1. **Order History page** — wire to `/api/orders` so users can see their past orders.
2. **Order Detail page** — show single order with items, status, timeline.
3. **My Wishlist page** — wire to `/api/wishlists`.
4. **My Returns page** — wire to `/api/returns`.

### 🟡 Medium Priority

5. **Coupon code input in Checkout** — backend is 100% ready, just need a text input added to checkout form.
6. **Forgot Password** — need to send reset email via Resend.
7. **Product reviews on Product Detail page** — backend is ready, just need to show reviews on the page.

### 🟢 Nice to Have (Phase 2)

8. **Shared Wishlist page** — public link to share your wishlist.

---

## FILE STRUCTURE (where things are)

```
Eva Bloom/
├── client/                    ← React frontend
│   └── src/
│       ├── pages/
│       │   ├── Home.jsx       ← Homepage
│       │   ├── Shop.jsx       ← Product listing
│       │   ├── ProductDetail.jsx ← Single product
│       │   ├── auth/
│       │   │   ├── Login.jsx
│       │   │   └── Register.jsx
│       │   ├── customer/
│       │   │   ├── ProfileSettings.jsx
│       │   │   ├── Checkout.jsx
│       │   │   ├── SavedAddresses.jsx
│       │   │   ├── OrderHistory.jsx   ← ⚠️ not wired
│       │   │   ├── MyWishlist.jsx     ← ⚠️ not wired
│       │   │   └── MyReturns.jsx      ← ⚠️ not wired
│       │   └── admin/
│       │       └── (all admin pages)  ← ✅ WIRED
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   └── CartDrawer.jsx
│       └── context/
│           ├── AuthContext.jsx   ← manages login state
│           └── CartContext.jsx   ← manages cart state
│
└── server/                    ← Express backend
    ├── prisma/
    │   ├── schema.prisma      ← database structure
    │   └── seed.js            ← adds sample products to database
    └── src/
        ├── routes/            ← API URL definitions
        ├── controllers/       ← request handlers
        ├── services/          ← business logic
        ├── middleware/        ← auth, validation, rate limiting
        └── validators/        ← input validation rules
```

---

## HOW TO RUN THE PROJECT

```bash
# Terminal 1 — Start Backend
cd server
npm run dev
# Should print: Server running on port 3000

# Terminal 2 — Start Frontend
cd client
npm run dev
# Should print: Local: http://localhost:5173

# To add products to database (first time only)
cd server
node prisma/seed.js
```

---

## API SUMMARY (what the backend can do)

| What | API | Done? |
|------|-----|-------|
| Register | POST /api/auth/register | ✅ |
| Login | POST /api/auth/login | ✅ |
| Google Login | POST /api/auth/google | ✅ |
| Logout | POST /api/auth/logout | ✅ |
| Get my profile | GET /api/users/me | ✅ |
| Update profile | PATCH /api/users/me | ✅ |
| Delete account | DELETE /api/users/me | ✅ |
| Get all products | GET /api/products | ✅ |
| Get one product | GET /api/products/:slug | ✅ |
| Get cart | GET /api/cart | ✅ |
| Add to cart | POST /api/cart | ✅ |
| Update cart item | PATCH /api/cart/:id | ✅ |
| Remove from cart | DELETE /api/cart/:id | ✅ |
| Get addresses | GET /api/users/addresses | ✅ |
| Add address | POST /api/users/addresses | ✅ |
| Edit address | PATCH /api/users/addresses/:id | ✅ |
| Delete address | DELETE /api/users/addresses/:id | ✅ |
| Create order | POST /api/orders | ✅ |
| My orders | GET /api/orders | ✅ |
| One order | GET /api/orders/:id | ✅ |
| Verify payment | POST /api/payments/verify | ✅ |
| COD order | POST /api/payments/cod | ✅ |
| My wishlist | GET /api/wishlists | ✅ |
| Add to wishlist | POST /api/wishlists | ✅ |
| Remove wishlist | DELETE /api/wishlists/:id | ✅ |
| My returns | GET /api/returns | ✅ |
| Create return | POST /api/returns | ✅ |
| Get reviews | GET /api/reviews | ✅ |
| Post review | POST /api/reviews | ✅ |
| Upload image | POST /api/upload/image | ✅ |
| Admin endpoints | GET / PATCH / DELETE /api/admin/* | ✅ |
