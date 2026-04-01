const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { getDashboardMetrics } = require('../../controllers/admin/dashboard.controller')

const router = express.Router()

// GET /api/admin/dashboard
router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), getDashboardMetrics)

module.exports = router
