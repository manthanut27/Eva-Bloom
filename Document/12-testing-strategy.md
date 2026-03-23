# 12 — Testing Strategy

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## 1. Testing Philosophy

For a v1 launch by a single developer, the testing strategy is pragmatic:

- **Manual testing** covers all flows during development
- **Unit tests** cover critical business logic (calculations, validations, atomic operations)
- **Integration tests** cover the most critical API routes (auth, orders, payments)
- **E2E tests** deferred to Phase 2 when flows stabilize

This keeps testing overhead manageable while ensuring the most important paths — payment processing, stock management, and auth — are reliably covered.

---

## 2. Testing Layers

| Layer | Tool | Scope | When Run |
|-------|------|-------|----------|
| Unit | Jest | Service functions, validators, utils | On every commit |
| Integration | Jest + Supertest | API routes end-to-end | On every commit |
| Manual | Thunder Client / Postman | All routes during development | During feature build |
| E2E | Playwright (Phase 2) | Full user journeys | Before major releases |

---

## 3. Unit Tests

**Location:** `server/src/services/__tests__/`

### What to Unit Test

#### `order.service.js` — calculateOrderTotal()
```javascript
describe('calculateOrderTotal', () => {
  test('returns correct subtotal with no coupon', ...)
  test('applies PERCENT coupon correctly', ...)
  test('applies FLAT coupon correctly', ...)
  test('FLAT coupon cannot exceed order total', ...)
  test('rejects expired coupon', ...)
  test('rejects coupon below minimum order value', ...)
  test('rejects exhausted coupon (used_count >= max_uses)', ...)
})
```

#### `inventory.service.js` — deductStock()
```javascript
describe('deductStock', () => {
  test('deducts correct quantity from variant', ...)
  test('throws OUT_OF_STOCK when qty = 0', ...)
  test('throws OUT_OF_STOCK when requested qty > available qty', ...)
  test('restores stock on return approval', ...)
})
```

#### `coupon.service.js` — validateCoupon()
```javascript
describe('validateCoupon', () => {
  test('returns discount for valid PERCENT coupon', ...)
  test('returns discount for valid FLAT coupon', ...)
  test('throws COUPON_NOT_FOUND for unknown code', ...)
  test('throws COUPON_INACTIVE for is_active=false', ...)
  test('throws COUPON_EXPIRED for past expires_at', ...)
  test('throws COUPON_MIN_NOT_MET when subtotal < min_order_value', ...)
})
```

#### `lib/utils.js` — frontend utilities
```javascript
describe('formatPrice', () => {
  test('formats 45000 as ₹45,000', ...)
  test('formats 0 as ₹0', ...)
})

describe('generateOrderNumber', () => {
  test('returns JWL-YYYY-NNNNN format', ...)
  test('year matches current year', ...)
})
```

#### `payment.service.js` — verifyRazorpaySignature()
```javascript
describe('verifyRazorpaySignature', () => {
  test('returns true for valid HMAC signature', ...)
  test('throws INVALID_SIGNATURE for tampered payload', ...)
  test('throws INVALID_SIGNATURE for wrong secret', ...)
})
```

---

## 4. Integration Tests

**Location:** `server/src/routes/__tests__/`
**Tool:** Jest + Supertest

Use a dedicated test database (separate Supabase project or local PostgreSQL via Docker).

### Auth Routes

```javascript
describe('POST /api/auth/sync', () => {
  test('creates user row on first call', ...)
  test('returns existing user on subsequent calls', ...)
  test('returns 401 without auth header', ...)
})
```

### Product Routes

```javascript
describe('GET /api/products', () => {
  test('returns paginated product list', ...)
  test('filters by category slug', ...)
  test('filters by price range', ...)
  test('returns search results for keyword', ...)
  test('returns empty array for no results — not error', ...)
})

describe('GET /api/products/:slug', () => {
  test('returns product with variants and images', ...)
  test('returns 404 for non-existent slug', ...)
  test('does not return inactive products', ...)
})
```

### Cart Routes

```javascript
describe('POST /api/cart', () => {
  test('adds item to cart', ...)
  test('increments quantity if variant already in cart', ...)
  test('returns 409 for out-of-stock variant', ...)
  test('returns 401 without auth', ...)
})
```

### Order & Payment Routes

```javascript
describe('POST /api/orders', () => {
  test('creates order and returns razorpay_order_id', ...)
  test('applies valid coupon and reduces total', ...)
  test('returns 409 if stock runs out during checkout', ...)
  test('returns 422 for expired coupon', ...)
})

describe('POST /api/payments/verify', () => {
  test('confirms order on valid Razorpay signature', ...)
  test('returns 400 on invalid signature', ...)
  test('is idempotent — same payload returns same result', ...)
})
```

### Admin Routes

```javascript
describe('PATCH /api/admin/orders/:id/status', () => {
  test('updates status with ADMIN role', ...)
  test('returns 403 with CUSTOMER role', ...)
  test('triggers email on DISPATCHED status', ...)
})

describe('POST /api/admin/returns/:id/approve', () => {
  test('sets return status to REFUNDED', ...)
  test('restores stock quantity', ...)
  test('calls Razorpay refund API', ...)
})
```

---

## 5. Manual Testing Checklist

Run through this checklist after completing each Phase from doc 10.

### Auth Flow
- [ ] Register with new email → verification email arrives in inbox
- [ ] Try to purchase before email verified → blocked with clear message
- [ ] Login with email/password → session persists on refresh
- [ ] Login with Google OAuth → user row created in DB
- [ ] Forgot password → reset email arrives, link works
- [ ] Banned account → clear error message on login
- [ ] JWT expired → auto-redirect to login

### Product Browsing
- [ ] Home page shows featured products
- [ ] Shop page loads with all active products
- [ ] Category filter shows only products in that category
- [ ] Price range filter works (min and max)
- [ ] Sort by price ascending/descending works
- [ ] Product with no active variants shows "Out of Stock"
- [ ] Low stock variant shows amber "Low Stock" badge
- [ ] Product detail shows all images in gallery
- [ ] Variant picker changes price display
- [ ] Inactive products do NOT appear on storefront

### Cart
- [ ] Add to cart → success toast, cart icon badge increments
- [ ] Add same variant again → quantity increments (no duplicate)
- [ ] Cart drawer opens with correct items
- [ ] Update quantity in cart → subtotal updates
- [ ] Remove item → item disappears, total updates
- [ ] Cart persists after page refresh
- [ ] Cart persists after closing and reopening browser

### Checkout
- [ ] Checkout requires login — redirect to login page
- [ ] Address picker shows saved addresses
- [ ] New address form validates all required fields
- [ ] Coupon code validates on blur/submit
- [ ] Expired coupon → error message shown
- [ ] Coupon below min order → error with minimum shown
- [ ] Order summary shows correct breakdown
- [ ] Razorpay modal opens with correct amount
- [ ] Test payment succeeds → redirect to order success page
- [ ] Order confirmation email received within 2 minutes
- [ ] Stock decremented after payment confirmed
- [ ] COD order created → appears in admin dashboard

### Customer Account
- [ ] Order history shows all own orders
- [ ] Order detail shows correct items from product_snapshot
- [ ] Order detail shows correct address from address_snapshot
- [ ] Tracking number shown once order is DISPATCHED
- [ ] Return request form available only for DELIVERED orders
- [ ] Wishlist add/remove works
- [ ] Wishlist share generates a URL
- [ ] Public wishlist URL viewable without login

### Admin Dashboard
- [ ] Admin login → redirected to /admin/dashboard
- [ ] Customer login → redirected to /, cannot access /admin/*
- [ ] Create product with variants and images → appears on storefront
- [ ] Edit product price → old orders show original price (snapshot)
- [ ] Order list filters by status, date, payment method
- [ ] Update order to DISPATCHED with tracking number → customer email sent
- [ ] Approve return → Razorpay refund triggered → stock restored
- [ ] Create coupon → coupon works at checkout
- [ ] Approve review → review appears on product page
- [ ] Audit log shows all admin actions with timestamps

### Security
- [ ] Access `/api/admin/products` without auth → 401
- [ ] Access `/api/admin/products` as CUSTOMER → 403
- [ ] Send malformed JSON → 400 with validation details
- [ ] Attempt SQL injection in search query → no error, no data leak
- [ ] Replay same payment verify request → idempotent, no double-order

---

## 6. Razorpay Test Cards

Use these in Razorpay test mode during development:

| Card Number | Network | Result |
|-------------|---------|--------|
| 4111 1111 1111 1111 | Visa | Success |
| 5267 3181 8797 5449 | Mastercard | Success |
| 4111 1111 1111 1111 | Visa | Failure (use CVV 400) |

**Test UPI:** `success@razorpay` (always succeeds)
**Test Net Banking:** Any bank, any credentials in test mode

---

## 7. API Testing with Thunder Client

Thunder Client is a VS Code extension (alternative to Postman) for testing API routes.

### Setup
1. Install **Thunder Client** extension in VS Code
2. Create a Collection: "Eva Bloom API"
3. Set environment variable: `baseUrl = http://localhost:3000`

### Auth Header
After logging in, copy the Supabase JWT and set as:
```
Header: Authorization
Value: Bearer eyJhbGci...
```

### Test Order
1. `GET {{baseUrl}}/api/health` — verify server running
2. `POST {{baseUrl}}/api/auth/sync` — create user row
3. `GET {{baseUrl}}/api/products` — verify products list
4. `POST {{baseUrl}}/api/cart` — add item
5. `POST {{baseUrl}}/api/orders` — create order
6. `POST {{baseUrl}}/api/payments/verify` — simulate payment

---

## 8. Pre-Launch Test Run

Run this complete test on production environment before announcing launch:

```
1. Open evabloom.in in Chrome (incognito)
2. Register a new account with a real email
3. Verify the confirmation email arrives
4. Browse products, apply a filter
5. Add product to cart
6. Apply coupon code
7. Complete checkout with Razorpay (small ₹1 test transaction in live mode)
8. Verify order confirmation email
9. Log into admin dashboard (/admin)
10. Find the order, update status to Dispatched
11. Verify dispatch email received by customer
12. Submit a return request as customer
13. Approve return as admin — verify refund triggered in Razorpay dashboard
14. Check audit log — verify all admin actions logged
```

If all 14 steps pass on production, the site is ready to launch.
