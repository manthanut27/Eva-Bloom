const jwt = require('jsonwebtoken')
const prisma = require('../config/db')

const JWT_SECRET = process.env.JWT_SECRET || 
  (process.env.NODE_ENV === 'development' ? 'dev-only-secret' : (() => { throw new Error('JWT_SECRET environment variable is required in production') })());

async function requireAuth(req, res, next) {
  try {
    // 1. Prefer HttpOnly cookie (most secure — invisible to JS)
    // 2. Fall back to Authorization header (for mobile / API clients)
    let token = req.cookies?.auth_token

    if (!token) {
      const authHeader = req.headers.authorization
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.split(' ')[1]
      }
    }

    if (!token) {
      return res.status(401).json({ success: false, error: { code: 'TOKEN_MISSING', message: 'Authentication required' } })
    }

    let payload
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      // Expired or tampered token
      return res.status(401).json({ success: false, error: { code: 'TOKEN_INVALID', message: 'Session expired — please log in again' } })
    }

    const dbUser = await prisma.user.findUnique({ where: { id: payload.id } })
    if (!dbUser) {
      return res.status(401).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'Account not found' } })
    }
    if (dbUser.isBanned) {
      return res.status(403).json({ success: false, error: { code: 'ACCOUNT_BANNED', message: 'Account suspended' } })
    }

    req.user = dbUser
    next()
  } catch (err) {
    next(err)
  }
}

module.exports = { requireAuth }
