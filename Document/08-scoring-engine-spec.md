# 08 — Business Rules & Scoring Engine Spec

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

> Note: Eva Bloom does not have a traditional "scoring engine" (e.g. credit scoring, recommendation ML model). This document covers all business rule engines in the system: pricing logic, coupon validation, stock management, order total calculation, search ranking, and review scoring. These are the core computational rules that drive the platform.

---

## 1. Order Total Calculation Engine

**Location:** `server/src/services/order.service.js → calculateOrderTotal()`

### Inputs
```javascript
{
  cartItems: [{ variantId, quantity, price }],
  couponCode: string | null,
  userId: string
}
```

### Rules (applied in strict order)

```
1. SUBTOTAL = SUM(variant.price × quantity) for each cart item

2. COUPON VALIDATION (if couponCode present):
   a. Lookup coupon by code
   b. REJECT if: coupon.isActive = false
   c. REJECT if: coupon.expiresAt < NOW()
   d. REJECT if: coupon.maxUses !== null AND coupon.usedCount >= coupon.maxUses
   e. REJECT if: coupon.minOrderValue !== null AND SUBTOTAL < coupon.minOrderValue
   f. CALCULATE discount:
      - PERCENT type: discount = SUBTOTAL × (coupon.value / 100)
      - FLAT type:    discount = MIN(coupon.value, SUBTOTAL)  ← never exceed order total

3. DISCOUNT_AMOUNT = calculated discount (0 if no valid coupon)

4. TOTAL = SUBTOTAL - DISCOUNT_AMOUNT

5. RETURN { subtotal, discountAmount, totalAmount }
```

### Edge Cases
- Cart item price is read from `product_variants.price` at time of order, not from cache
- If a variant price changed between cart addition and checkout, the fresh DB price is used
- Minimum order value check uses subtotal BEFORE discount, not after

---

## 2. Stock Management Engine

**Location:** `server/src/services/inventory.service.js`

### Stock Deduction (on order confirmed)

```javascript
// Atomic deduction — prevents overselling
const result = await prisma.productVariant.updateMany({
  where: {
    id: variantId,
    stock_qty: { gte: quantityOrdered }   // ← key: only update if stock available
  },
  data: {
    stock_qty: { decrement: quantityOrdered }
  }
})

// result.count === 0 means stock ran out — rollback the entire order
if (result.count === 0) throw new OutOfStockError(variantId)
```

### Stock Restoration (on order cancelled or return approved)

```javascript
await prisma.productVariant.update({
  where: { id: variantId },
  data: { stock_qty: { increment: quantityReturned } }
})
```

### Stock Status Labels

| Condition | Label | Badge Color |
|-----------|-------|-------------|
| stock_qty = 0 | Out of Stock | Red |
| stock_qty > 0 AND stock_qty ≤ low_stock_threshold | Low Stock | Amber |
| stock_qty > low_stock_threshold | In Stock | Green |

### Low Stock Alert Rule
- `lowStock.job.js` runs daily at 09:00 AM
- Queries: `WHERE stock_qty <= low_stock_threshold AND stock_qty > 0 AND is_active = true`
- Sends email alert to admin with list of affected variants

### Race Condition Protection
The `updateMany` with `stock_qty >= quantityOrdered` condition is the atomic guard. PostgreSQL handles concurrent transactions — only one will succeed when two users buy the last item simultaneously.

---

## 3. Coupon Validation Engine

**Location:** `server/src/services/coupon.service.js`

### Validation Flow

```
validateCoupon(code, subtotal, userId)
  │
  ├─ Find coupon by code (case-insensitive)
  │   └─ Not found → COUPON_NOT_FOUND error
  │
  ├─ Check is_active = true
  │   └─ False → COUPON_INACTIVE error
  │
  ├─ Check expires_at > NOW() (if set)
  │   └─ Expired → COUPON_EXPIRED error
  │
  ├─ Check used_count < max_uses (if set)
  │   └─ Exceeded → COUPON_EXHAUSTED error
  │
  ├─ Check subtotal >= min_order_value (if set)
  │   └─ Below minimum → COUPON_MIN_NOT_MET error (include min value in message)
  │
  └─ Calculate and return discount amount
```

### Concurrent Use Protection

When an order is confirmed, `used_count` is incremented atomically:

```javascript
await prisma.coupon.update({
  where: { id: couponId },
  data: { usedCount: { increment: 1 } }
})
```

The `used_count < max_uses` check happens before order creation. In high concurrency, a tiny race window exists — acceptable for a jewelry store at this scale.

---

## 4. Search Ranking Engine

**Location:** `server/src/services/search.service.js`

### Full-Text Search Query

```sql
SELECT
  p.*,
  ts_rank(p.search_vector, query) AS rank
FROM products p,
     plainto_tsquery('english', $1) query
WHERE
  p.search_vector @@ query
  AND p.is_active = true
ORDER BY rank DESC
LIMIT $2 OFFSET $3;
```

### search_vector Composition

```sql
search_vector = to_tsvector('english',
  coalesce(name, '')        ||  ' ' ||   -- weight A (highest)
  coalesce(material, '')    ||  ' ' ||   -- weight B
  coalesce(purity, '')      ||  ' ' ||   -- weight B
  coalesce(description, '')              -- weight C (lowest)
)
```

### Sort Options

| sort param | SQL ORDER BY |
|------------|-------------|
| `price_asc` | `MIN(variant.price) ASC` |
| `price_desc` | `MIN(variant.price) DESC` |
| `newest` | `products.created_at DESC` |
| `rating` | `AVG(reviews.rating) DESC` (approved only) |
| `bestseller` | `COUNT(order_items.id) DESC` (last 30 days) |
| default | `products.created_at DESC` |

---

## 5. Average Rating Calculation

**Location:** Computed at query time via DB aggregate

```sql
SELECT
  p.*,
  COALESCE(AVG(r.rating), 0) AS average_rating,
  COUNT(r.id) AS review_count
FROM products p
LEFT JOIN reviews r ON r.product_id = p.id AND r.is_approved = true
GROUP BY p.id
```

### Display Rules
- Rating displayed to 1 decimal place: 4.3, not 4.333
- Minimum 1 approved review required to show stars
- Products with 0 reviews show no star display (not 0 stars)

---

## 6. Order Number Generation

**Location:** `server/src/services/order.service.js → generateOrderNumber()`

```javascript
function generateOrderNumber() {
  const year  = new Date().getFullYear()           // 2026
  const seq   = String(await getNextSequence()).padStart(5, '0')  // 00042
  return `JWL-${year}-${seq}`                      // JWL-2026-00042
}
```

Sequence is maintained via a DB counter or atomic increment on a `sequences` table. Guaranteed unique via `@unique` constraint on `orders.order_number`.

---

## 7. Price Display Rules

All prices in Indian Rupees (INR), formatted as:

```javascript
new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0   // No paise — ₹45,000 not ₹45,000.00
}).format(amount)
```

### Compare Price Logic (Strikethrough)
- Show compare price only when `comparePrice > price`
- Show discount percentage badge: `Math.round((1 - price/comparePrice) * 100) + '% off'`
- Never show negative discount — validate in admin form with Zod

---

## 8. Abandoned Cart Detection

**Location:** `server/src/jobs/abandonedCart.job.js`

### Detection Query

```sql
SELECT DISTINCT ci.user_id
FROM cart_items ci
JOIN users u ON u.id = ci.user_id
WHERE ci.updated_at < NOW() - INTERVAL '1 hour'
AND NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.user_id = ci.user_id
  AND o.status IN ('PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED')
  AND o.created_at > NOW() - INTERVAL '24 hours'
)
```

### Email Cadence
- **1 hour:** First reminder — "You left something behind"
- **24 hours:** Second reminder — same cart + auto-generated 10% off coupon
- **No further emails** — maximum 2 per abandoned cart session

### Coupon Auto-Generation
On 24h email, a coupon is auto-created:
```javascript
{
  code: `CART-${userId.slice(0,6).toUpperCase()}-${Date.now()}`,
  type: 'PERCENT',
  value: 10,
  maxUses: 1,
  expiresAt: addDays(new Date(), 3)  // expires in 3 days
}
```
