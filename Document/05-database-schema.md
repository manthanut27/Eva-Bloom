# 05 — Database Schema

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Database:** PostgreSQL 15 via Supabase
**ORM:** Prisma
**Total Tables:** 16

---

## 1. Schema Conventions

- All tables have: `id UUID PRIMARY KEY DEFAULT uuid_generate_v4()`, `created_at TIMESTAMPTZ DEFAULT NOW()`, `updated_at TIMESTAMPTZ` (auto via Prisma `@updatedAt`)
- All table names are **snake_case** (`@map` in Prisma)
- All column names are **snake_case** (`@map` in Prisma)
- Foreign keys are indexed
- Soft deletes are NOT used — records are marked `is_active = false` instead

---

## 2. Enums

```prisma
enum Role             { CUSTOMER  STAFF      ADMIN }
enum OrderStatus      { PENDING   CONFIRMED  DISPATCHED  DELIVERED  CANCELLED }
enum PaymentMethod    { RAZORPAY  COD }
enum PaymentStatus    { PENDING   PAID       FAILED      REFUNDED }
enum PaymentTxnStatus { CREATED   CAPTURED   FAILED      REFUNDED }
enum CouponType       { PERCENT   FLAT }
enum ReturnStatus     { REQUESTED APPROVED   REJECTED    REFUNDED }
```

---

## 3. Tables

### users
Mirrors Supabase Auth. Every authenticated user has a row here with a role.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| email | TEXT | UNIQUE, NOT NULL | |
| full_name | TEXT | NOT NULL | |
| phone | TEXT | nullable | |
| avatar_url | TEXT | nullable | |
| role | Role ENUM | NOT NULL, DEFAULT CUSTOMER | INDEX |
| is_verified | BOOLEAN | DEFAULT false | |
| is_banned | BOOLEAN | DEFAULT false | |
| supabase_uid | UUID | UNIQUE, nullable | FK to Supabase auth.users |
| created_at | TIMESTAMPTZ | DEFAULT NOW() | |
| updated_at | TIMESTAMPTZ | auto | |

---

### addresses
Multiple delivery addresses per user. Snapshot is copied to orders at checkout.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| user_id | UUID | FK → users, INDEX | CASCADE delete |
| label | TEXT | nullable | "Home", "Work" |
| full_name | TEXT | NOT NULL | Recipient name |
| phone | TEXT | NOT NULL | |
| line1 | TEXT | NOT NULL | |
| line2 | TEXT | nullable | |
| city | TEXT | NOT NULL | |
| state | TEXT | NOT NULL | |
| pincode | TEXT | NOT NULL | |
| is_default | BOOLEAN | DEFAULT false | |

---

### categories
Supports subcategories via self-referencing `parent_id`.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| name | TEXT | UNIQUE, NOT NULL | |
| slug | TEXT | UNIQUE, NOT NULL | INDEX — used in URLs |
| description | TEXT | nullable | |
| image_url | TEXT | nullable | |
| is_active | BOOLEAN | DEFAULT true | |
| sort_order | INT | DEFAULT 0 | |
| parent_id | UUID | FK → categories, nullable | Self-referencing |

---

### products
Master product catalog. Each product has many variants.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| category_id | UUID | FK → categories, INDEX | |
| name | TEXT | NOT NULL | |
| slug | TEXT | UNIQUE, NOT NULL, INDEX | URL identifier |
| description | TEXT | nullable | |
| base_price | NUMERIC(10,2) | NOT NULL | Display price (variants override) |
| material | TEXT | nullable | Gold, Silver, Platinum |
| purity | TEXT | nullable | 22kt, 18kt, 925 |
| weight_grams | NUMERIC(8,3) | nullable | |
| is_active | BOOLEAN | DEFAULT true, INDEX | |
| is_featured | BOOLEAN | DEFAULT false, INDEX | |
| meta_title | TEXT | nullable | SEO |
| meta_description | TEXT | nullable | SEO |
| search_vector | tsvector | nullable, GIN INDEX | Full-text search |

**DB Trigger:** `search_vector` auto-updated on INSERT/UPDATE:
```sql
NEW.search_vector := to_tsvector('english',
  coalesce(NEW.name,'') || ' ' || coalesce(NEW.description,'') ||
  ' ' || coalesce(NEW.material,'') || ' ' || coalesce(NEW.purity,'')
);
```

---

### product_variants
Each row is one purchasable SKU. A product may have many variants.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| product_id | UUID | FK → products, INDEX | CASCADE delete |
| sku | TEXT | UNIQUE, NOT NULL, INDEX | |
| size | TEXT | nullable | Ring size, chain length |
| metal_color | TEXT | nullable | Yellow, White, Rose |
| stone_type | TEXT | nullable | Diamond, Ruby, None |
| price | NUMERIC(10,2) | NOT NULL | |
| compare_price | NUMERIC(10,2) | nullable | Strikethrough price |
| stock_qty | INT | DEFAULT 0, NOT NULL | |
| low_stock_threshold | INT | DEFAULT 5 | Alert when stock ≤ this |
| is_active | BOOLEAN | DEFAULT true | |

**Unique constraint:** `(product_id, size, metal_color, stone_type)` — no duplicate combos.

---

### product_images
Multiple images per product, ordered by `sort_order`.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| product_id | UUID | FK → products, INDEX | CASCADE delete |
| url | TEXT | NOT NULL | Supabase Storage URL |
| alt_text | TEXT | nullable | |
| sort_order | INT | DEFAULT 0 | Gallery order |
| is_primary | BOOLEAN | DEFAULT false | Thumbnail image |

---

### coupons
Discount codes — flat amount or percentage off.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| code | TEXT | UNIQUE, NOT NULL, INDEX | |
| type | CouponType ENUM | NOT NULL | PERCENT or FLAT |
| value | NUMERIC(10,2) | NOT NULL | 20 = 20% or ₹20 |
| min_order_value | NUMERIC(10,2) | nullable | Minimum cart total |
| max_uses | INT | nullable | null = unlimited |
| used_count | INT | DEFAULT 0 | Incremented atomically |
| expires_at | TIMESTAMPTZ | nullable | |
| is_active | BOOLEAN | DEFAULT true, INDEX | |

---

### orders
One row per placed order. Address is frozen as JSON snapshot.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| user_id | UUID | FK → users, INDEX | |
| order_number | TEXT | UNIQUE, NOT NULL, INDEX | JWL-2026-00042 |
| status | OrderStatus ENUM | NOT NULL, INDEX | |
| payment_method | PaymentMethod ENUM | NOT NULL | |
| payment_status | PaymentStatus ENUM | NOT NULL, INDEX | |
| subtotal | NUMERIC(10,2) | NOT NULL | |
| discount_amount | NUMERIC(10,2) | DEFAULT 0 | |
| total_amount | NUMERIC(10,2) | NOT NULL | |
| coupon_id | UUID | FK → coupons, nullable | |
| address_id | UUID | FK → addresses, nullable | Reference (may be deleted later) |
| address_snapshot | JSONB | NOT NULL | **Frozen copy** of address at order time |
| tracking_number | TEXT | nullable | Added manually by admin |
| notes | TEXT | nullable | |

**Why `address_snapshot`?** If a user later edits or deletes their address, old orders still display the correct delivery address. The snapshot is written at order creation and never updated.

---

### order_items
Line items within an order. Product data is frozen as JSON.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| order_id | UUID | FK → orders, INDEX | CASCADE delete |
| variant_id | UUID | FK → product_variants, nullable | SetNull on variant delete |
| product_snapshot | JSONB | NOT NULL | **Frozen copy** of product+variant at purchase |
| quantity | INT | NOT NULL | |
| unit_price | NUMERIC(10,2) | NOT NULL | Price locked at purchase time |
| engraving_text | TEXT | nullable | |

**`product_snapshot` shape:**
```json
{
  "name": "22kt Gold Diamond Ring",
  "sku": "GDR-22KT-YG-DIA-7",
  "price": 45000,
  "size": "7",
  "metalColor": "Yellow Gold",
  "stoneType": "Diamond",
  "imageUrl": "https://..."
}
```

---

### payments
Full Razorpay transaction record per order.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| order_id | UUID | FK → orders, UNIQUE, INDEX | One payment per order |
| razorpay_order_id | TEXT | UNIQUE, nullable | null for COD |
| razorpay_payment_id | TEXT | UNIQUE, nullable | Set after payment captured |
| razorpay_signature | TEXT | nullable | For verification |
| amount | NUMERIC(10,2) | NOT NULL | |
| currency | TEXT | DEFAULT 'INR' | |
| status | PaymentTxnStatus ENUM | DEFAULT CREATED | |
| refund_id | TEXT | nullable | Set after refund triggered |
| refund_amount | NUMERIC(10,2) | nullable | |
| refunded_at | TIMESTAMPTZ | nullable | |

---

### returns
Return request per order. Links back to order for refund processing.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| order_id | UUID | FK → orders, INDEX | |
| user_id | UUID | FK → users | |
| reason | TEXT | NOT NULL | Customer-provided reason |
| status | ReturnStatus ENUM | DEFAULT REQUESTED, INDEX | |
| admin_note | TEXT | nullable | Filled on approve/reject |
| refund_amount | NUMERIC(10,2) | nullable | Set on approval |

---

### cart_items
Persistent cart stored in DB. Redis is primary; this is the fallback.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| user_id | UUID | FK → users, INDEX | CASCADE delete |
| variant_id | UUID | FK → product_variants | CASCADE delete |
| quantity | INT | DEFAULT 1, NOT NULL | |
| engraving_text | TEXT | nullable | |

**Unique constraint:** `(user_id, variant_id)` — upsert on add to cart instead of duplicate.

---

### wishlists
One row per saved product per user. Token enables public sharing.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| user_id | UUID | FK → users, INDEX | CASCADE delete |
| product_id | UUID | FK → products | CASCADE delete |
| share_token | TEXT | UNIQUE, nullable, INDEX | Generated on first share |

**Unique constraint:** `(user_id, product_id)` — no duplicate products.

---

### reviews
Verified-buyer reviews only. Requires order_id to enforce this.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| product_id | UUID | FK → products, INDEX | CASCADE delete |
| user_id | UUID | FK → users | |
| order_id | UUID | FK → orders | Enforces verified buyer |
| rating | SMALLINT | NOT NULL | 1–5, validated in Zod |
| title | TEXT | nullable | |
| body | TEXT | nullable | |
| photo_urls | TEXT[] | nullable | Supabase Storage URLs |
| is_approved | BOOLEAN | DEFAULT false, INDEX | Must be approved to show |

**Unique constraint:** `(user_id, order_id, product_id)` — one review per product per order.

---

### notifications
In-app notification feed per user.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| user_id | UUID | FK → users, INDEX | CASCADE delete |
| type | TEXT | NOT NULL | order_confirmed, order_dispatched, etc. |
| title | TEXT | NOT NULL | |
| body | TEXT | nullable | |
| is_read | BOOLEAN | DEFAULT false, INDEX | |
| link | TEXT | nullable | e.g. /account/orders/:id |
| order_id | UUID | FK → orders, nullable | SetNull on order delete |

---

### audit_logs
Append-only log of every admin action. Never deleted.

| Column | Type | Constraints | Notes |
|--------|------|-------------|-------|
| id | UUID | PK | |
| admin_id | UUID | FK → users, INDEX | |
| action | TEXT | NOT NULL | entity.verb format: product.create |
| entity_type | TEXT | nullable | "product", "order", "user" |
| entity_id | UUID | nullable | ID of affected row |
| diff | JSONB | nullable | `{ before: {...}, after: {...} }` |
| ip_address | TEXT | nullable | |
| created_at | TIMESTAMPTZ | DEFAULT NOW(), INDEX | No updated_at — append only |

---

## 4. Key Indexes Summary

```sql
-- Full-text search
CREATE INDEX products_search_idx ON products USING GIN(search_vector);

-- Frequent filter queries
CREATE INDEX idx_products_active    ON products(is_active);
CREATE INDEX idx_products_featured  ON products(is_featured);
CREATE INDEX idx_orders_status      ON orders(status);
CREATE INDEX idx_orders_payment     ON orders(payment_status);
CREATE INDEX idx_reviews_approved   ON reviews(is_approved);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- All foreign keys are indexed via Prisma @@index directives
```

---

## 5. Row Level Security (RLS) Policies

Applied in Supabase as second line of defence behind Express RBAC:

```sql
-- users: own row only
CREATE POLICY "Users can view own row" ON users
  FOR SELECT USING (auth.uid()::text = supabase_uid::text);

-- orders: own orders only
CREATE POLICY "Customers see own orders" ON orders
  FOR SELECT USING (user_id = (SELECT id FROM users WHERE supabase_uid = auth.uid()));

-- cart_items: own cart only
CREATE POLICY "Own cart only" ON cart_items
  FOR ALL USING (user_id = (SELECT id FROM users WHERE supabase_uid = auth.uid()));

-- reviews: insert only if order belongs to user
CREATE POLICY "Verified buyer review" ON reviews
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_id
      AND orders.user_id = (SELECT id FROM users WHERE supabase_uid = auth.uid())
    )
  );
```

---

## 6. Post-Migration SQL (Run in Supabase SQL Editor)

After `npx prisma migrate dev --name init`, run these manually:

```sql
-- 1. GIN index for full-text search
CREATE INDEX products_search_idx ON products USING GIN(search_vector);

-- 2. Auto-update trigger for search_vector
CREATE OR REPLACE FUNCTION update_search_vector()
RETURNS TRIGGER AS $$
BEGIN
  NEW.search_vector := to_tsvector('english',
    coalesce(NEW.name, '') || ' ' ||
    coalesce(NEW.description, '') || ' ' ||
    coalesce(NEW.material, '') || ' ' ||
    coalesce(NEW.purity, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_search_update
BEFORE INSERT OR UPDATE ON products
FOR EACH ROW EXECUTE FUNCTION update_search_vector();

-- 3. Enable uuid extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```
