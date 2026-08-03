import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartApi } from '../api/cart';

const CartContext = createContext(null);
const emptyCart = { items: [], itemCount: 0, grandTotal: 0 };

export function CartProvider({ children }) {
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshCart = useCallback(async () => {
    try {
      const res = await cartApi.get();
      const payload = res.data?.data || res.data;
      setCart(payload);
    } catch (err) {
      console.error('Failed to load cart', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refreshCart(); }, [refreshCart]);

  const addToCart = async (productId, quantity = 1, variantId = null) => {
    setError(null);
    try {
      const res = await cartApi.add(productId, quantity, variantId);
      const payload = res.data?.data || res.data;
      setCart(payload);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Could not add to cart.';
      setError(message);
      return { success: false, message };
    }
  };

  const updateQuantity = async (cartId, quantity) => {
    setError(null);
    try {
      const res = await cartApi.update(cartId, quantity);
      const payload = res.data?.data || res.data;
      setCart(payload);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Could not update quantity.';
      setError(message);
      return { success: false, message };
    }
  };

  const removeItem = async (cartId) => {
    setError(null);
    try {
      const res = await cartApi.remove(cartId);
      const payload = res.data?.data || res.data;
      setCart(payload);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove item.');
    }
  };

  return (
    <CartContext.Provider value={{ cart, loading, error, addToCart, updateQuantity, removeItem, refreshCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
