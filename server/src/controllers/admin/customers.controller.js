const prisma = require('../../config/db')
const { createAuditLog } = require('../../services/audit.service')

async function listAdminCustomers(req, res, next) {
  try {
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER' },
      include: {
        _count: {
          select: { orders: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    const data = customers.map(c => ({
      id: c.id,
      name: c.fullName,
      email: c.email,
      phone: c.phone || 'N/A',
      ordersCount: c._count.orders,
      isVerified: c.isVerified,
      isBanned: c.isBanned,
      createdAt: c.createdAt
    }))

    return res.json({ success: true, data })
  } catch (err) {
    return next(err)
  }
}

async function toggleCustomerBan(req, res, next) {
  try {
    const { id } = req.params
    const { isBanned } = req.body

    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) {
      return res.status(404).json({ success: false, error: { message: 'Customer not found' } })
    }

    if (user.role === 'ADMIN') {
      return res.status(403).json({ success: false, error: { message: 'Cannot ban an admin' } })
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isBanned: Boolean(isBanned) },
      select: { id: true, email: true, isBanned: true }
    })

    await createAuditLog({
      adminId: req.user.id,
      action: updated.isBanned ? 'user.ban' : 'user.unban',
      entityType: 'user',
      entityId: updated.id,
      diff: { before: user, after: updated },
      ipAddress: req.ip,
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAdminCustomers, toggleCustomerBan }
