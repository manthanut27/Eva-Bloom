const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { createReviewSchema } = require('../validators/review.validator')
const { createReview, listApprovedReviewsForProduct } = require('../controllers/reviews.controller')

const router = express.Router()

// POST /api/reviews
router.post('/', requireAuth, requireRole('CUSTOMER'), validate(createReviewSchema), createReview)

// GET /api/reviews/:productId (public)
router.get('/:productId', listApprovedReviewsForProduct)

module.exports = router

