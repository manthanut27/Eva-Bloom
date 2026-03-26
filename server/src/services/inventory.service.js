function httpError(statusCode, code, message) {
  const err = new Error(message ?? code)
  err.statusCode = statusCode
  err.code = code
  return err
}

// Hard requirement: atomic stock deduction.
// Uses updateMany with stockQty >= qty condition to prevent race conditions.
async function deductStockAtomically({ tx, items }) {
  for (const item of items) {
    const variantId = item.variantId
    const qty = Number(item.quantity)

    if (!variantId || !Number.isFinite(qty) || qty <= 0) {
      throw httpError(400, 'VALIDATION_ERROR', 'Invalid stock deduction request')
    }

    const result = await tx.productVariant.updateMany({
      where: { id: variantId, stockQty: { gte: qty } },
      data: { stockQty: { decrement: qty } },
    })

    if (result.count === 0) {
      // Throwing stops the transaction so order/payment changes roll back.
      throw httpError(409, 'OUT_OF_STOCK', 'Order cannot be confirmed: stock ran out')
    }
  }
}

module.exports = { deductStockAtomically }

