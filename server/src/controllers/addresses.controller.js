const prisma = require('../config/db')
const { sanitizeText } = require('../lib/sanitize')

async function listAddresses(req, res, next) {
  try {
    const userId = req.user.id
    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' },
    })
    return res.json({ success: true, data: addresses })
  } catch (err) {
    return next(err)
  }
}

async function createAddress(req, res, next) {
  try {
    const userId = req.user.id
    const payload = req.body

    const created = await prisma.$transaction(async (tx) => {
      const createdRow = await tx.address.create({
        data: {
          userId,
          label: payload.label == null ? null : sanitizeText(payload.label),
          fullName: sanitizeText(payload.fullName),
          phone: sanitizeText(payload.phone),
          line1: sanitizeText(payload.line1),
          line2: payload.line2 == null ? null : sanitizeText(payload.line2),
          city: sanitizeText(payload.city),
          state: sanitizeText(payload.state),
          pincode: sanitizeText(payload.pincode),
          isDefault: payload.isDefault ?? false,
        },
      })

      if (createdRow.isDefault) {
        await tx.address.updateMany({
          where: { userId, NOT: { id: createdRow.id } },
          data: { isDefault: false },
        })
      }

      return createdRow
    })

    return res.status(201).json({ success: true, data: created })
  } catch (err) {
    return next(err)
  }
}

async function updateAddress(req, res, next) {
  try {
    const userId = req.user.id
    const addressId = req.params.id

    const payload = req.body
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.address.findFirst({ where: { id: addressId, userId } })
      if (!existing) throw Object.assign(new Error('Address not found'), { statusCode: 404, code: 'NOT_FOUND' })

      const data = {
        label: payload.label === undefined ? undefined : (payload.label == null ? null : sanitizeText(payload.label)),
        fullName: payload.fullName === undefined ? undefined : sanitizeText(payload.fullName),
        phone: payload.phone === undefined ? undefined : sanitizeText(payload.phone),
        line1: payload.line1 === undefined ? undefined : sanitizeText(payload.line1),
        line2: payload.line2 === undefined ? undefined : (payload.line2 == null ? null : sanitizeText(payload.line2)),
        city: payload.city === undefined ? undefined : sanitizeText(payload.city),
        state: payload.state === undefined ? undefined : sanitizeText(payload.state),
        pincode: payload.pincode === undefined ? undefined : sanitizeText(payload.pincode),
        isDefault: payload.isDefault === undefined ? undefined : payload.isDefault,
      }

      const row = await tx.address.update({
        where: { id: addressId },
        data,
      })

      if (payload.isDefault === true) {
        await tx.address.updateMany({
          where: { userId, NOT: { id: addressId } },
          data: { isDefault: false },
        })
      }

      return row
    })

    return res.json({ success: true, data: updated })
  } catch (err) {
    return next(err)
  }
}

async function deleteAddress(req, res, next) {
  try {
    const userId = req.user.id
    const addressId = req.params.id

    const deleted = await prisma.address.deleteMany({ where: { id: addressId, userId } })
    if (!deleted.count) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } })

    return res.json({ success: true, data: { removed: true } })
  } catch (err) {
    return next(err)
  }
}

module.exports = { listAddresses, createAddress, updateAddress, deleteAddress }

