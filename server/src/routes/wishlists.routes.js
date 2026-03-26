const express = require('express')
const { requireAuth } = require('../middleware/auth.middleware')
const { requireRole } = require('../middleware/rbac.middleware')
const { validate } = require('../middleware/validate.middleware')
const { addWishlistSchema } = require('../validators/wishlist.validator')
const {
  listWishlists,
  addToWishlist,
  removeFromWishlist,
  shareWishlist,
  publicWishlist,
} = require('../controllers/wishlists.controller')

const router = express.Router()

// GET /api/wishlists
router.get('/', requireAuth, requireRole('CUSTOMER'), listWishlists)

// POST /api/wishlists
router.post('/', requireAuth, requireRole('CUSTOMER'), validate(addWishlistSchema), addToWishlist)

// DELETE /api/wishlists/:productId
router.delete('/:productId', requireAuth, requireRole('CUSTOMER'), removeFromWishlist)

// POST /api/wishlists/share
router.post('/share', requireAuth, requireRole('CUSTOMER'), shareWishlist)

// GET /api/wishlists/public/:token
router.get('/public/:token', publicWishlist)

module.exports = router

