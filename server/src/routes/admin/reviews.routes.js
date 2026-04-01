const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { listPendingReviews, updateReviewStatus } = require('../../controllers/admin/reviews.controller')

const router = express.Router()

router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listPendingReviews)
router.patch('/:id/status', requireAuth, requireRole('ADMIN', 'STAFF'), updateReviewStatus)

module.exports = router
