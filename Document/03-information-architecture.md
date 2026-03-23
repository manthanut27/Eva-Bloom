# 03 — Information Architecture

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## 1. Site Map

```
Eva Bloom
├── Public (no login required)
│   ├── / — Home
│   │   ├── Featured products
│   │   ├── Category grid
│   │   ├── New arrivals
│   │   └── Promotional banners
│   ├── /shop — Product Catalog
│   │   ├── Category filter sidebar
│   │   ├── Material / price / stone filters
│   │   ├── Sort controls
│   │   └── Product grid (paginated)
│   ├── /shop/:category — Filtered Catalog
│   ├── /product/:slug — Product Detail
│   │   ├── Image gallery
│   │   ├── Variant picker (size, metal, stone)
│   │   ├── Add to cart / wishlist
│   │   ├── Product description
│   │   ├── Reviews section
│   │   └── Related products
│   ├── /wishlist/:token — Shared Wishlist (public URL)
│   ├── /login
│   ├── /register
│   └── /forgot-password
│
├── Customer (login required)
│   ├── /cart — Cart
│   │   ├── Item list with qty controls
│   │   ├── Coupon code field
│   │   └── Order summary
│   ├── /checkout — Checkout
│   │   ├── Address selection / new address form
│   │   ├── Payment method selection
│   │   └── Order review + pay button
│   ├── /order-success — Order Confirmation
│   └── /account — Account
│       ├── /account/orders — Order History
│       ├── /account/orders/:id — Order Detail + Timeline
│       ├── /account/wishlist — My Wishlist
│       ├── /account/addresses — Saved Addresses
│       ├── /account/returns — My Returns
│       └── /account/profile — Profile Settings
│
└── Admin (ADMIN or STAFF role required)
    ├── /admin/dashboard — Overview Stats
    ├── /admin/products — Product List
    ├── /admin/products/new — Add Product
    ├── /admin/products/:id/edit — Edit Product
    ├── /admin/orders — All Orders
    ├── /admin/orders/:id — Order Detail + Status Update
    ├── /admin/customers — Customer List
    ├── /admin/returns — Return Requests
    ├── /admin/coupons — Coupon Management
    ├── /admin/reviews — Review Moderation
    └── /admin/audit-logs — Audit Log (ADMIN only)
```

---

## 2. Navigation Structure

### Primary Navigation (Customer)
```
Logo | Shop | [Search] | [Wishlist icon] | [Cart icon] | [Account icon]
```

### Category Navigation (within Shop)
```
All | Rings | Necklaces | Earrings | Bangles | Pendants | Bracelets
```

### Account Sidebar
```
My Orders
My Wishlist
Saved Addresses
My Returns
Profile Settings
Logout
```

### Admin Sidebar
```
Dashboard
Products
Orders
Customers
Returns
Coupons
Reviews
Audit Logs (Admin only)
```

---

## 3. Page-Level Content Inventory

### Home Page
| Section | Content | Source |
|---------|---------|--------|
| Hero banner | Image, headline, CTA button | Admin CMS / static |
| Featured products | Up to 8 products marked is_featured=true | DB query |
| Category grid | All active top-level categories with images | DB query |
| New arrivals | 8 most recently created active products | DB query |

### Product Catalog Page
| Element | Content | Source |
|---------|---------|--------|
| Filter sidebar | Categories, materials, price range, metal colors, stones | DB enum + range |
| Product cards | Name, primary image, base price, rating average | DB join |
| Pagination | 20 items per page | DB count |
| Active filters | Pill badges showing current filters | URL params |

### Product Detail Page
| Element | Content | Source |
|---------|---------|--------|
| Image gallery | Up to 10 images, sorted by sort_order | product_images table |
| Product title | Name, category breadcrumb | products table |
| Pricing | Variant price, compare price (strikethrough) | product_variants |
| Variant picker | Size, metal color, stone type dropdowns | product_variants |
| Stock status | Derived from stock_qty vs threshold | product_variants |
| Reviews | Approved reviews with rating, body, photos | reviews table |
| Average rating | Computed from approved reviews | DB aggregate |

### Order Detail Page (Customer)
| Element | Content | Source |
|---------|---------|--------|
| Status timeline | Visual stepper: Pending → Confirmed → Dispatched → Delivered | orders.status |
| Items | From product_snapshot JSON — frozen at purchase time | order_items |
| Address | From address_snapshot JSON — frozen at purchase time | orders |
| Payment info | Method, status, amount | orders + payments |
| Tracking number | Shown once status = DISPATCHED | orders.tracking_number |
| Return button | Shown only when status = DELIVERED | conditional |

---

## 4. URL Structure & Routing Rules

### URL Conventions
- All URLs use kebab-case slugs
- Product URLs: `/product/22kt-gold-diamond-ring` (slug from product name)
- Category URLs: `/shop/rings`, `/shop/necklaces`
- Shared wishlist: `/wishlist/a1b2c3d4` (random token)
- Admin URLs: all prefixed with `/admin/`

### Route Protection Rules

| Route Pattern | Auth Required | Role Required |
|---------------|---------------|---------------|
| `/` `/shop` `/product/*` | No | None |
| `/wishlist/:token` | No | None |
| `/login` `/register` | No (redirect if logged in) | None |
| `/cart` `/checkout` | Yes | CUSTOMER |
| `/account/*` | Yes | CUSTOMER |
| `/admin/*` | Yes | ADMIN or STAFF |
| `/admin/audit-logs` | Yes | ADMIN only |

### Redirect Rules
- Logged-in user visiting `/login` → redirect to `/`
- Unauthenticated user visiting `/cart` → redirect to `/login?redirect=/cart`
- After login → redirect to the original intended URL
- Non-existent product slug → 404 page

---

## 5. Content Types

### Product
```
name, slug, description, basePrice, material, purity, weightGrams,
isActive, isFeatured, metaTitle, metaDescription
→ has many: ProductVariant, ProductImage, Review, Wishlist
→ belongs to: Category
```

### Product Variant
```
sku, size, metalColor, stoneType, price, comparePrice,
stockQty, lowStockThreshold, isActive
→ belongs to: Product
```

### Order
```
orderNumber, status, paymentMethod, paymentStatus,
subtotal, discountAmount, totalAmount,
addressSnapshot (JSON), trackingNumber, notes
→ belongs to: User, Coupon
→ has many: OrderItem, Payment, Return, Notification
```

### User
```
email, fullName, phone, avatarUrl, role,
isVerified, isBanned, supabaseUid
→ has many: Address, Order, CartItem, Wishlist, Review, Return
```

---

## 6. Data Display Formats

| Data Type | Format | Example |
|-----------|--------|---------|
| Price | Indian Rupee, no decimals | ₹4,500 |
| Date | DD Mon YYYY | 15 Mar 2026 |
| Order number | JWL-YYYY-NNNNN | JWL-2026-00042 |
| Phone | Indian format | +91 98765 43210 |
| Weight | grams with 1 decimal | 4.5g |
| Rating | Stars out of 5 | ★★★★☆ |
| Stock | Quantity or status label | 3 left / Low Stock / Out of Stock |
