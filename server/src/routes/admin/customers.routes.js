const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { listAdminCustomers, toggleCustomerBan } = require('../../controllers/admin/customers.controller')

const router = express.Router()

router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listAdminCustomers)
router.patch('/:id/ban', requireAuth, requireRole('ADMIN', 'STAFF'), toggleCustomerBan)

module.exports = router
