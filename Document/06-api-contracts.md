# 06 — API Contracts

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Base URL:** `http://localhost:3000` (dev) / `https://api.evabloom.in` (prod)
**Format:** All requests and responses are `application/json`
**Auth:** `Authorization: Bearer <supabase_jwt>`

---

## 1. Response Envelope

All responses follow this shape:

```json
// Success
{ "success": true, "data": { ... } }

// Success with pagination
{ "success": true, "data": [...], "meta": { "total": 100, "page": 1, "limit": 20, "totalPages": 5 } }

// Error
{ "success": false, "error": { "code": "PRODUCT_NOT_FOUND", "message": "The requested product does not exist", "details": {} } }
```

---

## 2. Error Codes

| HTTP Status | Code | When |
|-------------|------|------|
| 400 | VALIDATION_ERROR | Zod schema fails |
| 401 | TOKEN_MISSING | No Authorization header |
| 401 | TOKEN_INVALID | JWT expired or invalid |
| 403 | INSUFFICIENT_ROLE | Customer hitting admin route |
| 403 | ACCOUNT_BANNED | Banned user login attempt |
| 404 | NOT_FOUND | Resource does not exist |
| 409 | DUPLICATE_ENTRY | Unique constraint violation |
| 409 | OUT_OF_STOCK | Order placed for variant with qty=0 |
| 422 | COUPON_EXPIRED | Business rule violation |
| 429 | TOO_MANY_REQUESTS | Rate limit exceeded |
| 500 | INTERNAL_ERROR | Unexpected server error |

---

## 3. Auth Routes (`/api/auth`)

### POST /api/auth/sync
Syncs Supabase Auth user to our `users` table on first login.
Called automatically by frontend after successful Supabase login.

**Auth:** Required (Supabase JWT)

**Request:**
```json
{ "fullName": "Manthan Utekar", "phone": "9876543210" }
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "manthan@example.com",
    "fullName": "Manthan Utekar",
    "role": "CUSTOMER",
    "isVerified": false
  }
}
```

---

## 4. Product Routes (`/api/products`)

### GET /api/products
List products with filters and pagination.

**Auth:** Public

**Query Params:**
```
category    string   — category slug
material    string   — Gold / Silver / Platinum
minPrice    number   — minimum price
maxPrice    number   — maximum price
metalColor  string   — Yellow / White / Rose
stoneType   string   — Diamond / Ruby / Emerald
search      string   — full-text search query
sort        string   — price_asc | price_desc | newest | rating
page        number   — default 1
limit       number   — default 20, max 50
featured    boolean  — only featured products
```

**Response 200:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "22kt Gold Diamond Ring",
      "slug": "22kt-gold-diamond-ring",
      "basePrice": 45000,
      "material": "Gold",
      "purity": "22kt",
      "primaryImage": "https://...",
      "averageRating": 4.5,
      "reviewCount": 12,
      "isActive": true,
      "isFeatured": false,
      "category": { "id": "uuid", "name": "Rings", "slug": "rings" }
    }
  ],
  "meta": { "total": 142, "page": 1, "limit": 20, "totalPages": 8 }
}
```

---

### GET /api/products/:slug
Single product with all variants and images.

**Auth:** Public

**Response 200:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "22kt Gold Diamond Ring",
    "slug": "22kt-gold-diamond-ring",
    "description": "...",
    "basePrice": 45000,
    "material": "Gold",
    "purity": "22kt",
    "weightGrams": 4.5,
    "category": { "id": "uuid", "name": "Rings" },
    "images": [
      { "id": "uuid", "url": "https://...", "altText": "...", "isPrimary": true, "sortOrder": 0 }
    ],
    "variants": [
      {
        "id": "uuid",
        "sku": "GDR-22KT-YG-DIA-7",
        "size": "7",
        "metalColor": "Yellow Gold",
        "stoneType": "Diamond",
        "price": 45000,
        "comparePrice": 50000,
        "stockQty": 3,
        "lowStockThreshold": 5,
        "isActive": true
      }
    ],
    "averageRating": 4.5,
    "reviewCount": 12
  }
}
```

---

## 5. Cart Routes (`/api/cart`)

### GET /api/cart
**Auth:** Customer

**Response 200:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "variantId": "uuid",
        "quantity": 2,
        "engravingText": "For Mom",
        "variant": {
          "sku": "...", "size": "7", "price": 45000,
          "product": { "name": "...", "slug": "...", "primaryImage": "..." }
        }
      }
    ],
    "subtotal": 90000,
    "itemCount": 2
  }
}
```

---

### POST /api/cart
Add or update item in cart.

**Auth:** Customer

**Request:**
```json
{ "variantId": "uuid", "quantity": 1, "engravingText": "Love you" }
```

**Response 200:**
```json
{ "success": true, "data": { "message": "Cart updated", "itemCount": 3 } }
```

**Error 409:** `OUT_OF_STOCK` if variant stock_qty = 0

---

### PATCH /api/cart/:itemId
Update quantity of a cart item.

**Auth:** Customer

**Request:** `{ "quantity": 3 }`

---

### DELETE /api/cart/:itemId
Remove item from cart.

**Auth:** Customer

---

## 6. Order Routes (`/api/orders`)

### POST /api/orders
Create an order and initiate payment.

**Auth:** Customer

**Request:**
```json
{
  "addressId": "uuid",
  "paymentMethod": "RAZORPAY",
  "couponCode": "SAVE20"
}
```

**Response 201:**
```json
{
  "success": true,
  "data": {
    "orderId": "uuid",
    "orderNumber": "JWL-2026-00042",
    "razorpayOrderId": "order_xxxxx",
    "amount": 88000,
    "currency": "INR"
  }
}
```

**Error 409:** `OUT_OF_STOCK` — stock ran out during checkout

---

### POST /api/payments/verify
Verify Razorpay payment signature.

**Auth:** Customer

**Request:**
```json
{
  "razorpayOrderId": "order_xxxxx",
  "razorpayPaymentId": "pay_xxxxx",
  "razorpaySignature": "abc123..."
}
```

**Response 200:**
```json
{
  "success": true,
  "data": {
    "orderId": "uuid",
    "orderNumber": "JWL-2026-00042",
    "status": "CONFIRMED"
  }
}
```

---

### POST /api/payments/cod
Place a COD order.

**Auth:** Customer

**Request:** `{ "addressId": "uuid", "couponCode": "SAVE20" }`

---

### GET /api/orders
Customer's own order list.

**Auth:** Customer

**Query Params:** `page`, `limit`, `status`

---

### GET /api/orders/:id
Single order detail.

**Auth:** Customer (own orders only)

---

## 7. Return Routes (`/api/returns`)

### POST /api/returns
**Auth:** Customer

**Request:**
```json
{ "orderId": "uuid", "reason": "Product looks different from photos" }
```

---

### GET /api/returns
Customer's own return requests.

**Auth:** Customer

---

## 8. Wishlist Routes (`/api/wishlists`)

### GET /api/wishlists
**Auth:** Customer

### POST /api/wishlists
**Auth:** Customer
**Request:** `{ "productId": "uuid" }`

### DELETE /api/wishlists/:productId
**Auth:** Customer

### POST /api/wishlists/share
Generates a share token.
**Auth:** Customer
**Response:** `{ "shareToken": "abc123", "shareUrl": "https://evabloom.in/wishlist/abc123" }`

### GET /api/wishlists/public/:token
**Auth:** Public

---

## 9. Review Routes (`/api/reviews`)

### POST /api/reviews
**Auth:** Customer (must have purchased the product)

**Request:**
```json
{
  "productId": "uuid",
  "orderId": "uuid",
  "rating": 5,
  "title": "Beautiful ring!",
  "body": "Exactly as described. Arrived well-packaged.",
  "photoUrls": ["https://..."]
}
```

### GET /api/reviews/:productId
**Auth:** Public — returns only `is_approved = true` reviews

---

## 10. Admin Routes (`/api/admin`)

All admin routes require `ADMIN` or `STAFF` role unless noted.

### Products

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/products | ADMIN/STAFF | List all products (including inactive) |
| POST | /api/admin/products | ADMIN | Create product |
| PATCH | /api/admin/products/:id | ADMIN | Update product |
| DELETE | /api/admin/products/:id | ADMIN | Soft delete (set is_active=false) |
| POST | /api/admin/products/:id/variants | ADMIN | Add variant |
| PATCH | /api/admin/products/:id/variants/:vid | ADMIN | Update variant |

### Orders

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/orders | ADMIN/STAFF | List all orders with filters |
| GET | /api/admin/orders/:id | ADMIN/STAFF | Order detail |
| PATCH | /api/admin/orders/:id/status | ADMIN/STAFF | Update order status |

**PATCH /api/admin/orders/:id/status request:**
```json
{ "status": "DISPATCHED", "trackingNumber": "DL123456789IN" }
```

### Returns

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/returns | ADMIN/STAFF | List all returns |
| POST | /api/admin/returns/:id/approve | ADMIN | Approve + trigger refund |
| POST | /api/admin/returns/:id/reject | ADMIN | Reject with note |

**POST /api/admin/returns/:id/approve request:**
```json
{ "refundAmount": 45000, "adminNote": "Approved — product returned in good condition" }
```

### Reviews

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/reviews | ADMIN/STAFF | List pending + approved reviews |
| PATCH | /api/admin/reviews/:id/approve | ADMIN | Approve review |
| PATCH | /api/admin/reviews/:id/reject | ADMIN | Reject review |

### Coupons

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/coupons | ADMIN | List all coupons |
| POST | /api/admin/coupons | ADMIN | Create coupon |
| PATCH | /api/admin/coupons/:id | ADMIN | Update coupon |

### Users

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/customers | ADMIN | List all customers |
| PATCH | /api/admin/customers/:id/ban | ADMIN | Ban customer |
| PATCH | /api/admin/customers/:id/unban | ADMIN | Unban customer |

### Audit Logs

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /api/admin/audit-logs | ADMIN only | Paginated log |

---

## 11. Upload Routes (`/api/upload`)

### POST /api/upload/image
Upload product image to Supabase Storage.

**Auth:** ADMIN

**Content-Type:** `multipart/form-data`

**Request:** `file` (image file, max 5MB, jpg/png/webp)

**Response 200:**
```json
{ "success": true, "data": { "url": "https://supabase.../storage/v1/object/public/products/..." } }
```

---

## 12. Webhook Route

### POST /api/payments/webhook
Razorpay webhook — server-side fallback payment confirmation.

**Auth:** None (verified via Razorpay signature header)
**Content-Type:** Raw body (not parsed by express.json)

The route reads `x-razorpay-signature` header and verifies against the raw body using `RAZORPAY_KEY_SECRET`. Acts as fallback if frontend `/verify` call fails.
