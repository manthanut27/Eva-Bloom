const express = require('express')
const { requireAuth } = require('../../middleware/auth.middleware')
const { requireRole } = require('../../middleware/rbac.middleware')
const { listAdminCoupons, createCoupon, toggleCoupon, deleteCoupon } = require('../../controllers/admin/coupons.controller')

const router = express.Router()

router.get('/', requireAuth, requireRole('ADMIN', 'STAFF'), listAdminCoupons)
router.post('/', requireAuth, requireRole('ADMIN', 'STAFF'), createCoupon)
router.patch('/:id/toggle', requireAuth, requireRole('ADMIN', 'STAFF'), toggleCoupon)
router.delete('/:id', requireAuth, requireRole('ADMIN', 'STAFF'), deleteCoupon)

module.exports = router
