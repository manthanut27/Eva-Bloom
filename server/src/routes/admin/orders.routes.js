const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { listAdminOrders, getAdminOrderById, updateOrderStatus } = require('../../controllers/admin/orders.controller')

const router = express.Router()

// GET /api/admin/orders
router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listAdminOrders)
router.get('/:id', requireAuth, requireRole('ADMIN', 'STAFF'), getAdminOrderById)
router.patch('/:id/status', requireAuth, requireRole('ADMIN', 'STAFF'), updateOrderStatus)

module.exports = router
