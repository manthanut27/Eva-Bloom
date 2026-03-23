# 02 — User Stories & Acceptance Criteria

**Project:** Eva Bloom — Jewelry E-Commerce Website
**Version:** 1.0

---

## Legend

- **AC** = Acceptance Criteria
- **Priority:** P0 = Launch blocker | P1 = Launch required | P2 = Post-launch

---

## Customer Stories

---

### US-01 — Product Browsing
**As a** customer
**I want to** browse jewelry by category and apply filters
**So that** I can find products that match my budget and style

**Priority:** P0

**Acceptance Criteria:**
- AC1: Category pages load with all active products in that category
- AC2: Filters (material, price range, metal color, stone type) update results without page reload
- AC3: Sort options (price low/high, newest, bestseller, rating) work correctly
- AC4: Inactive products never appear on the storefront
- AC5: Page shows correct product count after filters are applied
- AC6: Filters can be cleared individually or all at once

---

### US-02 — Product Detail
**As a** customer
**I want to** view a detailed product page with all variant options
**So that** I can make an informed purchase decision

**Priority:** P0

**Acceptance Criteria:**
- AC1: Product page shows all images in a scrollable gallery
- AC2: Selecting a variant (size, metal color, stone) updates the displayed price
- AC3: Out-of-stock variants are shown as disabled, not hidden
- AC4: "Low Stock" badge appears when stock_qty ≤ low_stock_threshold
- AC5: Engraving text input is visible only for products that support it
- AC6: Related products section shows up to 4 items from the same category

---

### US-03 — Search
**As a** customer
**I want to** search for jewelry using keywords
**So that** I can quickly find a specific product without browsing

**Priority:** P1

**Acceptance Criteria:**
- AC1: Search returns relevant results for product name, material, and description
- AC2: Partial and imprecise queries still return useful results (tsvector full-text)
- AC3: Empty search results show a helpful "no results" state with suggestions
- AC4: Search input is debounced — API called after 300ms of inactivity
- AC5: Search results are paginated at 20 items per page

---

### US-04 — Cart Management
**As a** customer
**I want to** add products to a cart and manage quantities
**So that** I can purchase multiple items in one transaction

**Priority:** P0

**Acceptance Criteria:**
- AC1: Adding a variant to cart shows a success confirmation
- AC2: Adding the same variant again increments quantity rather than duplicating
- AC3: Cart persists across page refreshes and device sessions
- AC4: Removing an item updates totals immediately
- AC5: Cart shows current price — if price changes between sessions, new price is shown
- AC6: Cart is cleared automatically after a successful order

---

### US-05 — Checkout
**As a** customer
**I want to** complete a purchase with my preferred payment method
**So that** I can buy jewelry from home without visiting the store

**Priority:** P0

**Acceptance Criteria:**
- AC1: Checkout requires login — guests are prompted to sign in or register
- AC2: Customer can select a saved address or enter a new one
- AC3: Coupon code field validates in real time and shows discount amount
- AC4: Order summary shows subtotal, discount, and total before payment
- AC5: Razorpay modal opens with correct order amount
- AC6: Successful payment redirects to order confirmation page with order number
- AC7: Failed payment shows a clear error message and allows retry
- AC8: COD option is available as an alternative to online payment
- AC9: Stock is only deducted after payment is successfully verified

---

### US-06 — Order Tracking
**As a** customer
**I want to** view my order history and current status
**So that** I know when to expect my delivery

**Priority:** P0

**Acceptance Criteria:**
- AC1: Order history shows all past orders sorted by date (newest first)
- AC2: Each order shows status, items, total amount, and order number
- AC3: Order detail page shows a status timeline (Confirmed → Dispatched → Delivered)
- AC4: Tracking number is shown once admin marks order as Dispatched
- AC5: Customer can only view their own orders — no access to other users' orders

---

### US-07 — Wishlist
**As a** customer
**I want to** save products and share my wishlist
**So that** my family can gift me what I actually want for occasions

**Priority:** P1

**Acceptance Criteria:**
- AC1: Logged-in customer can add/remove products from wishlist
- AC2: Wishlist items persist across sessions
- AC3: "Share Wishlist" button generates a unique public URL
- AC4: Public wishlist URL is viewable without login
- AC5: Products sold out are still visible on wishlist with "Out of Stock" label
- AC6: Wishlist shows current price, not the price at time of saving

---

### US-08 — Return Request
**As a** customer
**I want to** raise a return request on a delivered order
**So that** I can get a refund if I'm unsatisfied with the product

**Priority:** P1

**Acceptance Criteria:**
- AC1: Return request option is only available for orders with status = DELIVERED
- AC2: Customer must provide a reason (minimum 20 characters)
- AC3: Only one return request allowed per order
- AC4: Customer can track return request status in their account
- AC5: Customer receives email notification when return is approved or rejected

---

### US-09 — Write a Review
**As a** customer
**I want to** leave a review on a product I purchased
**So that** I can help other buyers make informed decisions

**Priority:** P1

**Acceptance Criteria:**
- AC1: Review form is only shown to customers who purchased the specific product
- AC2: Rating (1–5 stars) is required; title and body are optional
- AC3: Up to 3 photos can be uploaded with a review
- AC4: Review is not publicly visible until admin approves it
- AC5: Customer sees a "Review pending approval" status after submission
- AC6: Only one review allowed per product per order

---

### US-10 — Authentication
**As a** customer
**I want to** register and log in securely
**So that** my orders and data are protected

**Priority:** P0

**Acceptance Criteria:**
- AC1: Registration requires email, password (min 8 chars), and full name
- AC2: Email verification is sent on registration — must verify before first purchase
- AC3: Google OAuth login works and creates a user record on first use
- AC4: Password reset flow sends a time-limited reset link to email
- AC5: Banned accounts receive a clear message on login attempt
- AC6: Session expires after 1 hour of inactivity — user is prompted to re-login

---

## Admin Stories

---

### US-11 — Product Creation
**As an** admin
**I want to** add new products with variants and images
**So that** customers can browse and purchase them

**Priority:** P0

**Acceptance Criteria:**
- AC1: Admin can create a product with name, description, category, base price, material, purity, weight
- AC2: Multiple variants (size × metal color × stone type) can be added per product
- AC3: Each variant has its own SKU, price, compare price, and stock quantity
- AC4: Up to 10 images can be uploaded per product
- AC5: Primary image is marked and shown as thumbnail everywhere
- AC6: Product is not visible on storefront until is_active = true
- AC7: Meta title and description can be set for SEO

---

### US-12 — Order Management
**As an** admin
**I want to** view and update all orders
**So that** I can fulfill them and keep customers informed

**Priority:** P0

**Acceptance Criteria:**
- AC1: Order list shows all orders with filters: status, date range, payment method
- AC2: Admin can update status: CONFIRMED → DISPATCHED → DELIVERED → CANCELLED
- AC3: Tracking number field appears when status is set to DISPATCHED
- AC4: Customer receives an email notification on every status change
- AC5: Cancelled orders restore stock quantity atomically
- AC6: Admin cannot skip statuses (e.g. cannot go from PENDING to DELIVERED)

---

### US-13 — Return Approval
**As an** admin
**I want to** approve or reject return requests and trigger refunds
**So that** customers get their money back promptly

**Priority:** P1

**Acceptance Criteria:**
- AC1: Return requests list shows all requests with status filter
- AC2: Admin can approve with a refund amount (full or partial)
- AC3: On approval, Razorpay Refund API is called automatically
- AC4: Stock quantity of returned variant is restored on approval
- AC5: Admin can reject with a note explaining the decision
- AC6: Customer is emailed in both approve and reject cases

---

### US-14 — Coupon Management
**As an** admin
**I want to** create and manage discount coupons
**So that** I can run limited promotions to drive sales

**Priority:** P1

**Acceptance Criteria:**
- AC1: Coupon codes are unique — duplicate codes are rejected
- AC2: Percent coupons cap at 100%; flat coupons cannot exceed order total
- AC3: Minimum order value is enforced at checkout
- AC4: Max uses is enforced atomically — concurrent requests cannot exceed the limit
- AC5: Expired coupons return a clear error at checkout
- AC6: Admin can deactivate a coupon without deleting it

---

### US-15 — Audit Log Visibility
**As an** admin
**I want to** see a log of all admin actions
**So that** I have full accountability over who changed what

**Priority:** P1

**Acceptance Criteria:**
- AC1: Every create/update/delete action by any admin/staff is logged
- AC2: Log shows: admin name, action type, affected entity, timestamp, IP address
- AC3: Diff shows before and after values for update actions
- AC4: Audit log is read-only — no one can edit or delete entries
- AC5: Log is paginated and filterable by admin, action type, and date

---

## Edge Cases & Error Scenarios

| Scenario | Expected Behaviour |
|----------|-------------------|
| Two users buy the last item simultaneously | Only one succeeds — atomic stock decrement. Second gets OUT_OF_STOCK error |
| Payment succeeds but webhook fails | Frontend verify endpoint as primary; webhook as fallback — idempotency key prevents double-processing |
| User applies coupon then removes item making total below minimum | Coupon is auto-removed and user is notified |
| Admin deletes a product that is in active carts | Cart shows product as unavailable; checkout blocked for that item |
| User tries to review without purchasing | API returns 403 FORBIDDEN — order_id check enforced at DB level |
| COD order — admin never confirms payment | Order stays PENDING — admin dashboard shows COD orders awaiting confirmation |
