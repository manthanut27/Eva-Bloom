import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

/**
 * CartContext now fully syncs with the backend API.
 *
 * Each item shape from GET /api/cart:
 *   { id, variantId, quantity, engravingText, variant: { sku, size, price, product: { name, slug, primaryImage } } }
 *
 * For backwards compatibility with CartDrawer/Checkout which use:
 *   item.id, item.name, item.variant (string), item.image, item.priceNumber, item.quantity
 * we map the API response to that shape.
 */

function mapApiItemToUiItem(apiItem) {
  return {
    id: apiItem.id,           // cart_item DB id (used for PATCH/DELETE)
    variantId: apiItem.variantId,
    name: apiItem.variant?.product?.name ?? '',
    variant: [apiItem.variant?.size, apiItem.variant?.sku].filter(Boolean).join(' · '),
    image: apiItem.variant?.product?.primaryImage ?? '',
    priceNumber: apiItem.variant?.price ?? 0,
    quantity: apiItem.quantity,
    engravingText: apiItem.engravingText ?? null,
  };
}

const isLoggedIn = () => !!localStorage.getItem('token');

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [isCartLoading, setIsCartLoading] = useState(false);

  // Load cart from server on mount (only if logged in)
  const refreshCart = useCallback(async () => {
    if (!isLoggedIn()) return;
    try {
      setIsCartLoading(true);
      const { data } = await api.get('/cart');
      setCartItems((data.data.items ?? []).map(mapApiItemToUiItem));
    } catch {
      // silently fail — user might not be logged in yet
    } finally {
      setIsCartLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  /**
   * Add item to cart.
   * Callers pass: { variantId, name, variant (string label), image, priceNumber }
   */
  const addToCart = useCallback(async (item) => {
    if (!isLoggedIn()) {
      toast.error('Please sign in to add items to your cart');
      return;
    }
    try {
      // Find existing cart item for this variantId
      const existing = cartItems.find((i) => i.variantId === item.variantId);
      const newQty = (existing?.quantity ?? 0) + 1;

      if (existing) {
        // PATCH quantity
        await api.patch(`/cart/${existing.id}`, { quantity: newQty });
      } else {
        // POST new item
        await api.post('/cart', { variantId: item.variantId, quantity: 1 });
      }
      await refreshCart();
      toast.success(`${item.name || 'Item'} added to bag!`);
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Could not add to cart';
      toast.error(msg);
    }
  }, [cartItems, refreshCart]);

  /**
   * Remove an item entirely by its cart item id (DB id).
   */
  const removeFromCart = useCallback(async (itemId) => {
    if (!itemId) {
      // ID is missing — refresh to get real IDs then do nothing (user retries)
      toast.error('Refresh the page and try again');
      await refreshCart();
      return;
    }
    try {
      await api.delete(`/cart/${itemId}`);
      // Sync from server so cart count etc. are accurate
      await refreshCart();
    } catch (err) {
      const msg = err.response?.data?.error?.message || 'Could not remove item';
      toast.error(msg);
    }
  }, [refreshCart]);

  /**
   * Update quantity by delta (+1 or -1).
   * delta = +1 increases, -1 decreases (min 1).
   */
  const updateQuantity = useCallback(async (itemId, _variantIgnored, delta) => {
    if (!itemId) return;
    const item = cartItems.find((i) => i.id === itemId);
    if (!item) return;
    const newQty = Math.max(1, item.quantity + delta);
    // Optimistic update
    setCartItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, quantity: newQty } : i))
    );
    try {
      await api.patch(`/cart/${itemId}`, { quantity: newQty });
    } catch (err) {
      // Roll back on failure
      await refreshCart();
      const msg = err.response?.data?.error?.message || 'Could not update quantity';
      toast.error(msg);
    }
  }, [cartItems, refreshCart]);

  const clearCart = useCallback(() => setCartItems([]), []);

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + (i.priceNumber || 0) * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, subtotal, isCartLoading, refreshCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>');
  return ctx;
};
