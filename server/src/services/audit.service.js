const prisma = require('../config/db')

/**
 * Creates an audit log record in PostgreSQL.
 * @param {Object} params
 * @param {string} params.adminId - The UUID of the logged-in admin.
 * @param {string} params.action - Format: 'entity.verb' (e.g. 'product.create')
 * @param {string} [params.entityType] - The type of entity affected (e.g. 'product')
 * @param {string} [params.entityId] - The UUID of the entity affected.
 * @param {Object} [params.diff] - JSON diff: { before: ..., after: ... }
 * @param {string} [params.ipAddress] - The request's IP address.
 */
async function createAuditLog({ adminId, action, entityType, entityId, diff = null, ipAddress = null }) {
  try {
    if (!adminId) return null;

    const log = await prisma.auditLog.create({
      data: {
        adminId,
        action,
        entityType,
        entityId,
        diff,
        ipAddress,
      },
    })
    return log
  } catch (err) {
    // Fail silently to avoid blocking critical admin operations if logging fails.
    console.error('[AuditLog] Failed to create audit log:', err.message)
    return null
  }
}

module.exports = { createAuditLog }
