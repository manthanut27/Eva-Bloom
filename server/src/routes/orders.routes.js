const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createRazorpayOrderSchema } = require('../validators/order.validator')
const { createOrder, listCustomerOrders, getCustomerOrderById, validateCouponApi } = require('../controllers/orders.controller')

const router = express.Router()

// POST /api/orders/validate-coupon — check coupon validity
router.post('/validate-coupon', requireAuth, validateCouponApi)

// POST /api/orders — Razorpay order creation
router.post('/', requireAuth, validate(createRazorpayOrderSchema), createOrder)

// GET /api/orders — own orders list
router.get('/', requireAuth, listCustomerOrders)

// GET /api/orders/:id — own order detail
router.get('/:id', requireAuth, getCustomerOrderById)

module.exports = router

