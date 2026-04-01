const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { listAuditLogs } = require('../../controllers/admin/audit.controller')

const router = express.Router()

router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listAuditLogs)

module.exports = router
