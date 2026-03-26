const jwt = require('jsonwebtoken')
const prisma = require('../config/db')

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-for-dev'

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, error: { code: 'TOKEN_MISSING', message: 'Auth header required' } })
    }
    
    const token = authHeader.split(' ')[1]
    
    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      return res.status(401).json({ success: false, error: { code: 'TOKEN_INVALID', message: 'Invalid token' } })
    }
    
    const dbUser = await prisma.user.findUnique({ where: { id: payload.id } })
    if (!dbUser) return res.status(401).json({ success: false, error: { code: 'USER_NOT_FOUND', message: 'User not found' } })
    if (dbUser.isBanned) return res.status(403).json({ success: false, error: { code: 'ACCOUNT_BANNED', message: 'Account banned' } })
    
    req.user = dbUser
    next()
  } catch (err) { 
    next(err) 
  }
}

module.exports = { requireAuth }
