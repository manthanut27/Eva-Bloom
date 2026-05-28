function errorHandler(err, req, res, next) {
  // Always log full stack + any Prisma error metadata to Render/production logs
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message)
  if (err.meta) console.error('[ERROR] Prisma meta:', JSON.stringify(err.meta))
  console.error(err.stack)

  if (err.code === 'P2002') return res.status(409).json({ success:false, error:{ code:'DUPLICATE_ENTRY' } })
  if (err.code === 'P2025') return res.status(404).json({ success:false, error:{ code:'NOT_FOUND' } })
  if (err.statusCode) return res.status(err.statusCode).json({ success:false, error:{ code:err.code, message:err.message } })
  res.status(500).json({ success:false, error:{ code:'INTERNAL_ERROR', message:err.message || 'Unexpected error', stack: err.stack } })
}
module.exports = { errorHandler }

