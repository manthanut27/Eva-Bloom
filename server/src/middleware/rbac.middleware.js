function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success:false, error:{ code:'TOKEN_MISSING' } })
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success:false, error:{ code:'INSUFFICIENT_ROLE', message:'Access denied' } })
    }
    next()
  }
}
module.exports = { requireRole }
