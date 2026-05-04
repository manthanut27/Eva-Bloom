const prisma = require('../config/db')
const sanitizeHtml = require('sanitize-html')

function sanitizeText(input) {
  return sanitizeHtml(input ?? '', { allowedTags: [], allowedAttributes: {} }).trim()
}

/**
 * GET /api/users/me
 * Returns the authenticated user's profile.
 */
async function getMe(req, res, next) {
  try {
    const userId = req.user.id

    const [user, orderCount, wishlistCount, addressCount, returnCount] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true, email: true, fullName: true, phone: true,
          avatarUrl: true, role: true, isVerified: true,
          createdAt: true, supabaseUid: true, wantsMarketingEmails: true,
        },
      }),
      prisma.order.count({ where: { userId } }),
      prisma.wishlist.count({ where: { userId } }),
      prisma.address.count({ where: { userId } }),
      prisma.return.count({ where: { userId } }),
    ])

    if (!user) return res.status(404).json({ success: false, error: { message: 'User not found' } })

    res.json({
      success: true,
      data: {
        user: {
          ...user,
          stats: { orderCount, wishlistCount, addressCount, returnCount },
        },
      },
    })
  } catch (err) {
    next(err)
  }
}

/**
 * PATCH /api/users/me
 * Updates fullName and/or phone of the authenticated user.
 */
async function updateMe(req, res, next) {
  try {
    const { fullName, phone, email, avatarUrl, wantsMarketingEmails } = req.body

    // If changing email, make sure it isn't already taken
    if (email && email !== req.user.email) {
      const existing = await prisma.user.findUnique({ where: { email } })
      if (existing) {
        return res.status(400).json({ success: false, error: { message: 'Email is already in use by another account' } })
      }
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(fullName ? { fullName: sanitizeText(fullName) } : {}),
        ...(phone !== undefined ? { phone: phone ? sanitizeText(phone) : null } : {}),
        ...(email ? { email: email.trim().toLowerCase() } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
        ...(wantsMarketingEmails !== undefined ? { wantsMarketingEmails: Boolean(wantsMarketingEmails) } : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        role: true,
        isVerified: true,
        wantsMarketingEmails: true,
      },
    })

    res.json({ success: true, data: { user: updated } })
  } catch (err) {
    next(err)
  }
}

async function deleteMe(req, res, next) {
  try {
    await prisma.user.delete({ where: { id: req.user.id } })
    // Clear the auth cookie
    res.clearCookie('auth_token', { httpOnly: true, path: '/' })
    res.json({ success: true, data: { message: 'Account deleted' } })
  } catch (err) {
    next(err)
  }
}

module.exports = { getMe, updateMe, deleteMe }
