# 01 — Product Requirements

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0
**Status:** Active Development
**Last Updated:** 2026

---

## 1. Product Overview

Eva Bloom is a full-stack jewelry e-commerce platform built for the Indian market. It enables a jewelry business to sell products online 24/7 with a customer-facing storefront, an admin dashboard, payment processing via Razorpay, and a complete order lifecycle management system.

The business is new — no physical online presence exists yet. This platform is the first digital channel for the brand.

---

## 2. Problem Statement

The business currently has no online presence. Customers cannot browse or purchase jewelry without visiting physically. This limits reach, operating hours, and growth potential. The platform solves this by providing a 24/7 online store tailored specifically to the Indian jewelry buyer.

---

## 3. Goals

### Business Goals
- Launch a production-ready online store before the next festive season
- Accept online payments via UPI, cards, net banking, EMI, and COD
- Allow admin to manage inventory, orders, and returns without developer help
- Build a foundation for Phase 2 features (WhatsApp, PWA, loyalty points)

### User Goals
- Browse jewelry by category, material, and price range
- View detailed product pages with multiple images and variant options
- Save items to a shareable wishlist for gift occasions
- Complete checkout in under 3 minutes
- Track order status and raise return requests self-service

---

## 4. Target Users

| User Type | Description | Primary Goal |
|-----------|-------------|--------------|
| Customer | Individual jewelry buyers, India-based, aged 18–55 | Browse, wishlist, and purchase jewelry online |
| Admin | Business owner managing the entire store | Manage products, orders, inventory, refunds |
| Staff | Support personnel handling order operations | View and update order statuses |

---

## 5. Functional Requirements

### 5.1 Customer — Storefront

#### Product Browsing
- View products by category (Rings, Necklaces, Earrings, Bangles, Pendants)
- Filter by material (Gold/Silver/Diamond), price range, metal color, stone type, purity
- Sort by price (low/high), newest, bestseller, rating
- Full-text search with typo tolerance via PostgreSQL tsvector
- Product detail page with image gallery, variant picker (size, metal color, stone), size guide, engraving text input
- Stock status indicator: In Stock / Low Stock / Out of Stock
- "Complete the look" related products section
- Recently viewed products

#### Cart & Checkout
- Persistent cart synced to account across devices (Redis primary, DB fallback)
- Guest checkout supported — convert to account post-purchase
- Multiple saved addresses with default selection
- Coupon code field with real-time discount calculation
- Order summary with itemized price breakdown
- Payment via Razorpay: UPI, cards, net banking, EMI, wallets
- Cash on Delivery option with manual admin confirmation
- Order confirmation page with order number and email confirmation

#### Customer Account
- Register via email/password or Google OAuth
- Email verification required before first purchase
- Full order history with status timeline per order
- Raise return requests on delivered orders
- Wishlist — save products, generate shareable public URL
- Edit profile, phone number, saved addresses
- In-app notification feed (order updates, return status)

### 5.2 Admin — Dashboard

#### Product Management
- Create, edit, delete products with multiple image uploads
- Manage variants per product: size, metal color, stone type, SKU
- Set stock quantity and low-stock alert threshold per variant
- Mark products as featured, active, or inactive
- Bulk CSV import for catalog
- SEO fields: meta title, meta description per product

#### Order Management
- View all orders with filters by status, date range, payment method
- Update order status: Confirmed → Dispatched → Delivered → Cancelled
- Add tracking number manually after booking courier via external app
- View itemized order details with frozen address and payment info
- Process refunds via Razorpay Refund API on approved returns

#### Returns & Refunds
- View all return requests with status
- Approve or reject with optional admin note
- On approval: trigger Razorpay refund and restore stock quantity atomically

#### Promotions
- Create coupon codes — flat (₹) or percentage (%) discount
- Set minimum order value, maximum uses, expiry date
- View usage count per coupon in real time

#### Reviews Moderation
- View all pending reviews awaiting approval
- Approve or reject before going live on storefront
- View photo attachments submitted with reviews

#### User Management
- View all customer accounts with order history
- Ban or unban accounts
- Admin and staff role assignment

#### Audit Logs
- Every admin action logged: who, what, when, IP address
- Before/after JSON diff for all edit actions
- Append-only — no deletions allowed

---

## 6. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | API P95 response < 300ms. Frontend LCP < 2.5s on mobile |
| Security | HTTPS everywhere. Helmet.js headers. Rate limiting on auth. Input sanitization |
| Availability | 99.5% uptime target. Vercel global CDN for frontend, Render for backend |
| Scalability | DB indexes on all FK and filter columns. Redis cart cache |
| Accessibility | WCAG 2.1 AA. Keyboard navigation. Screen reader labels on all interactive elements |
| SEO | Meta tags per page. Sitemap.xml. Open Graph tags on product pages |
| Mobile | Responsive, mobile-first layouts. Touch-friendly product gallery |
| Payments | PCI-DSS via Razorpay delegation. Webhook verification. Idempotency keys |

---

## 7. Out of Scope — v1 Launch

The following are explicitly excluded from the initial launch:

- GST invoice generation (deferred — no GSTIN registered yet)
- Shiprocket or any shipping API (manual courier booking via external app)
- SMS notifications via Twilio
- Sentry error monitoring
- Live gold/silver price feed
- Multi-language / i18n support
- Loyalty / points system
- Virtual try-on (AR)
- WhatsApp Business notifications
- A/B testing
- Mobile app (React Native)

All deferred items are tracked in the project checklist for Phase 2/3.

---

## 8. Constraints & Assumptions

### Constraints
- Business is new — no GSTIN registered, invoices deferred
- Shipping booked manually through external courier app — no API at launch
- Single-vendor store — no marketplace functionality
- India-only shipping for v1

### Assumptions
- Business has a valid Razorpay merchant account before launch
- Product photography is handled externally and provided as image files
- A custom domain is purchased before go-live
- Admin has basic web literacy to operate the dashboard

---

## 9. Success Metrics

- Checkout completion rate > 60%
- Page load time < 2 seconds on mobile
- Admin can add a new product in under 5 minutes
- Order status visible to customer within 1 minute of admin update
- Zero payment discrepancies at month end
