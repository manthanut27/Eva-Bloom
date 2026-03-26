const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createRazorpayOrderSchema } = require('../validators/order.validator')
const { createOrder, listCustomerOrders, getCustomerOrderById } = require('../controllers/orders.controller')

const router = express.Router()

// POST /api/orders — Razorpay order creation
router.post('/', requireAuth, requireRole('CUSTOMER'), validate(createRazorpayOrderSchema), createOrder)

// GET /api/orders — own orders list
router.get('/', requireAuth, requireRole('CUSTOMER'), listCustomerOrders)

// GET /api/orders/:id — own order detail
router.get('/:id', requireAuth, requireRole('CUSTOMER'), getCustomerOrderById)

module.exports = router

