const supabase = require('../config/supabase')
const prisma   = require('../config/db')

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ success:false, error:{ code:'TOKEN_MISSING', message:'Auth header required' } })
    }
    const token = authHeader.split(' ')[1]
    const { data: { user }, error } = await supabase.auth.getUser(token)
    if (error || !user) {
      return res.status(401).json({ success:false, error:{ code:'TOKEN_INVALID', message:'Invalid token' } })
    }
    const dbUser = await prisma.user.findUnique({ where: { supabaseUid: user.id } })
    if (!dbUser) return res.status(401).json({ success:false, error:{ code:'USER_NOT_FOUND' } })
    if (dbUser.isBanned) return res.status(403).json({ success:false, error:{ code:'ACCOUNT_BANNED' } })
    req.user = dbUser
    next()
  } catch (err) { next(err) }
}

module.exports = { requireAuth }
