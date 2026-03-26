const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createCodOrderSchema } = require('../validators/order.validator')
const { verifyPaymentSchema } = require('../validators/payment.validator')
const { verify, cod, webhook } = require('../controllers/payments.controller')

const router = express.Router()

// POST /api/payments/verify
router.post('/verify', requireAuth, requireRole('CUSTOMER'), validate(verifyPaymentSchema), verify)

// POST /api/payments/cod
router.post('/cod', requireAuth, requireRole('CUSTOMER'), validate(createCodOrderSchema), cod)

// POST /api/payments/webhook (no auth — verified via Razorpay webhook signature)
router.post('/webhook', webhook)

module.exports = router

