const prisma = require('../../config/db')

async function listAuditLogs(req, res, next) {
  try {
    const { action, adminId, limit = 50 } = req.query

    const where = {}
    if (action) where.action = action
    if (adminId) where.adminId = adminId

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: Number(limit),
      include: {
        admin: {
          select: { email: true, fullName: true }
        }
      }
    })

    const data = logs.map(log => ({
      id: log.id,
      adminEmail: log.admin?.email || 'System',
      adminName: log.admin?.fullName || 'System',
      action: log.action,
      entityType: log.entityType || 'SYSTEM',
      entityId: log.entityId || 'N/A',
      ipAddress: log.ipAddress || 'Unknown',
      diff: log.diff || {},
      createdAt: log.createdAt
    }))

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAuditLogs }
