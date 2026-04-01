const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { listAdminReturns, updateReturnStatus } = require('../../controllers/admin/returns.controller')

const router = express.Router()

// GET /api/admin/returns
router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listAdminReturns)

// PATCH /api/admin/returns/:id/status
router.patch('/:id/status', requireAuth, requireRole('ADMIN', 'STAFF'), updateReturnStatus)

module.exports = router
