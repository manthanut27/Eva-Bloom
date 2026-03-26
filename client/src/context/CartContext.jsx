import React, { createContext, useContext, useState, useCallback } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  // Add item — if same id+variant exists, increase qty
  const addToCart = useCallback((item) => {
    setCartItems((prev) => {
      const key = `${item.id}_${item.variant}`;
      const existing = prev.find((i) => `${i.id}_${i.variant}` === key);
      if (existing) {
        return prev.map((i) =>
          `${i.id}_${i.variant}` === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  // Remove item entirely
  const removeFromCart = useCallback((id, variant) => {
    setCartItems((prev) =>
      prev.filter((i) => !(i.id === id && i.variant === variant))
    );
  }, []);

  // Update quantity (min 1)
  const updateQuantity = useCallback((id, variant, delta) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.id === id && i.variant === variant
            ? { ...i, quantity: Math.max(1, i.quantity + delta) }
            : i
        )
    );
  }, []);

  const clearCart = useCallback(() => setCartItems([]), []);

  // Total count (sum of quantities)
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  // Raw subtotal — prices stored as numbers
  const subtotal = cartItems.reduce(
    (sum, i) => sum + (i.priceNumber || 0) * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart, cartCount, subtotal }}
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
