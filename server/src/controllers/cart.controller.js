const { addOrUpdateCartItem, getCartView, patchCartItemQuantity, deleteCartItem } = require('../services/cart.service')

async function getCart(req, res, next) {
  try {
    const userId = req.user.id
    const cart = await getCartView(userId)
    return res.json({ success: true, data: cart })
  } catch (err) {
    return next(err)
  }
}

async function postCart(req, res, next) {
  try {
    const userId = req.user.id
    const { variantId, quantity, engravingText } = req.body

    const { cartItem, itemCount } = await addOrUpdateCartItem({
      userId,
      variantId,
      quantity,
      engravingText,
    })

    return res.json({ success: true, data: { message: 'Cart updated', itemCount, cartItemId: cartItem.id } })
  } catch (err) {
    return next(err)
  }
}

async function patchCartItem(req, res, next) {
  try {
    const userId = req.user.id
    const itemId = req.params.itemId
    const { quantity } = req.body

    const { itemCount } = await patchCartItemQuantity({ userId, itemId, quantity })
    return res.json({ success: true, data: { message: 'Cart updated', itemCount } })
  } catch (err) {
    return next(err)
  }
}

async function deleteCartItemController(req, res, next) {
  try {
    const userId = req.user.id
    const itemId = req.params.itemId

    const { itemCount } = await deleteCartItem({ userId, itemId })
    return res.json({ success: true, data: { message: 'Cart updated', itemCount } })
  } catch (err) {
    return next(err)
  }
}

module.exports = { getCart, postCart, patchCartItem, deleteCartItemController }

