# 09 — Engineering Scope Definition

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## 1. In Scope — v1 Launch

Everything listed here must be built and working before the site goes live.

### Frontend
- [ ] Complete React + Vite + Tailwind v4 project setup
- [ ] Responsive design — mobile, tablet, desktop
- [ ] Framer Motion page transitions and micro-animations
- [ ] Customer storefront: Home, Shop, Product Detail, Cart, Checkout, Order Success
- [ ] Customer account: Order History, Order Detail, Wishlist, Addresses, Returns, Profile
- [ ] Auth pages: Login, Register, Forgot Password
- [ ] Admin dashboard: Dashboard, Products, Orders, Customers, Returns, Coupons, Reviews, Audit Logs
- [ ] ProtectedRoute wrapper (login wall)
- [ ] AdminRoute wrapper (role wall)
- [ ] Axios instance with JWT interceptor
- [ ] React Query for all server-state fetching
- [ ] Zustand cart store
- [ ] Razorpay checkout modal integration
- [ ] React Hook Form + Zod on all forms
- [ ] Toast notifications (react-hot-toast)
- [ ] shadcn/ui components for admin dashboard
- [ ] Image lazy loading on product grids

### Backend
- [ ] Express server with full middleware chain (Helmet, CORS, rate limit, error handler)
- [ ] All 13 route files wired to controllers
- [ ] All 8 service files with business logic
- [ ] Supabase JWT verification middleware
- [ ] RBAC role middleware
- [ ] Zod validation middleware + validator schemas
- [ ] Prisma schema with all 16 tables migrated
- [ ] Full-text search via PostgreSQL tsvector + GIN index
- [ ] Atomic stock deduction on order creation
- [ ] Razorpay: order creation, payment verification, refund API
- [ ] COD order flow
- [ ] Resend email service with all 6 email templates
- [ ] Abandoned cart cron job
- [ ] Low stock alert cron job
- [ ] Supabase Storage image upload endpoint
- [ ] Admin audit log middleware auto-logging all mutations
- [ ] Wishlist share token generation

### Infrastructure
- [ ] Vercel deployment for frontend with custom domain
- [ ] Render deployment for backend
- [ ] Cloudflare DNS + SSL
- [ ] GitHub Actions CI/CD pipeline
- [ ] Environment variables configured on all platforms
- [ ] Supabase RLS policies enabled
- [ ] Post-migration SQL: tsvector trigger + GIN index

---

## 2. Out of Scope — v1

These are tracked for future phases but must NOT be built now:

| Feature | Phase | Reason Deferred |
|---------|-------|-----------------|
| GST invoice PDF generation | Phase 2 | No GSTIN registered yet |
| Shiprocket API integration | Phase 2 | Manual courier booking for now |
| Twilio SMS notifications | Phase 2 | Resend email sufficient for launch |
| Sentry error monitoring | Phase 2 | Manual log monitoring at launch scale |
| Live gold/silver price feed | Phase 2 | Static pricing for v1 |
| WhatsApp Business API | Phase 2 | Email coverage sufficient for launch |
| A/B testing | Phase 3 | Needs real traffic first |
| Loyalty / points system | Phase 3 | Requires order history baseline |
| Virtual try-on (AR) | Phase 3 | High complexity, needs specialist SDK |
| React Native mobile app | Phase 4 | PWA covers mobile at launch |
| PWA implementation | Phase 2 | After web is stable |
| Multi-language (i18n) | Phase 3 | Only if Tier 2/3 city targeting confirmed |
| Algolia search upgrade | Phase 2 | PostgreSQL full-text sufficient for <5k products |
| Cloudinary migration | Phase 2 | Supabase Storage sufficient for MVP |

---

## 3. Technical Boundaries

### What the backend IS responsible for:
- All business logic
- All database reads and writes
- Payment creation and verification
- Stock deduction and restoration
- Email sending
- JWT verification
- Role enforcement
- Rate limiting
- Audit logging

### What the backend is NOT responsible for:
- UI rendering
- Client-side validation (Zod is duplicated on frontend for UX, but backend always re-validates)
- Image resizing (Supabase Storage handles this)
- DNS / SSL (Cloudflare)
- Shipping carrier communication (manual, external app)

### What the frontend IS responsible for:
- All UI rendering and user interactions
- Client-side form validation (UX only — not a security boundary)
- Razorpay modal display
- Session management via Supabase client SDK
- Route protection (UX only — API enforces the real boundary)

### What the frontend is NOT responsible for:
- Business logic (all moved to backend services)
- Payment verification (done server-side)
- Stock checks (done server-side at order creation)
- Coupon validation (done server-side)

---

## 4. API Contract Boundaries

| Rule | Enforcement |
|------|------------|
| Frontend validates forms for UX | Zod on frontend |
| Backend re-validates all input | Zod on backend — always |
| Payment amount never trusted from frontend | Backend reads price from DB |
| Stock never trusted from frontend | Backend reads stock from DB |
| User role never trusted from JWT claims | Backend looks up role from DB |
| Coupon discount never trusted from frontend | Backend calculates discount from DB |

---

## 5. Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| API response time (P50) | < 100ms | Server logs |
| API response time (P95) | < 300ms | Server logs |
| Frontend LCP | < 2.5s | Vercel Analytics |
| Frontend FID | < 100ms | Vercel Analytics |
| Frontend CLS | < 0.1 | Vercel Analytics |
| Product page load (mobile, 4G) | < 3s | Manual test |
| Cart to checkout flow | < 5 API calls | Code review |

---

## 6. Browser & Device Support

| Category | Minimum Support |
|----------|----------------|
| Chrome | Last 2 versions |
| Firefox | Last 2 versions |
| Safari | Last 2 versions (iOS + Mac) |
| Edge | Last 2 versions |
| Mobile Chrome (Android) | Last 2 versions |
| Mobile Safari (iOS) | iOS 15+ |
| Screen width | 320px minimum |

---

## 7. Accessibility Scope

In scope for v1:
- Semantic HTML (proper heading hierarchy, landmark regions)
- All interactive elements keyboard navigable
- Focus management in modals and drawers
- Alt text on all product images (required field in admin)
- Colour contrast ratio ≥ 4.5:1 on all text
- Form labels associated with inputs
- Error messages announced to screen readers

Not in scope for v1:
- Full ARIA compliance audit
- Screen reader testing on all pages
- High contrast theme

---

## 8. Definition of Done

A feature is considered complete when:

1. Backend route is implemented, tested manually via Thunder Client / Postman
2. Frontend page/component fetches and displays data correctly
3. Loading and error states are handled
4. Mobile layout is correct at 375px width
5. Admin can perform the corresponding admin action
6. Relevant email is triggered (order confirm, dispatch, etc.)
7. No console errors in production build
8. Code is committed with a descriptive commit message
