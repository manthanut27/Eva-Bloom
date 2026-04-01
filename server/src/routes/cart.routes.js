const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { upsertCartItemSchema, patchCartItemSchema } = require('../validators/cart.validator')
const { getCart, postCart, patchCartItem, deleteCartItemController } = require('../controllers/cart.controller')

const router = express.Router()

// GET /api/cart
router.get('/', requireAuth, getCart)

// POST /api/cart
router.post('/', requireAuth, validate(upsertCartItemSchema), postCart)

// PATCH /api/cart/:itemId
router.patch('/:itemId', requireAuth, validate(patchCartItemSchema), patchCartItem)

// DELETE /api/cart/:itemId
router.delete('/:itemId', requireAuth, deleteCartItemController)

module.exports = router

