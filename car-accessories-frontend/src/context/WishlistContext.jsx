import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { wishlistApi } from '../api/wishlist';
import { useCustomerAuth } from './CustomerAuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useCustomerAuth();
  const [productIds, setProductIds] = useState(new Set());

  const refresh = useCallback(async () => {
    if (!isAuthenticated) { setProductIds(new Set()); return; }
    try {
      const res = await wishlistApi.ids();
      setProductIds(new Set(res.data));
    } catch { /* non-fatal — heart icons just won't be pre-filled */ }
  }, [isAuthenticated]);

  useEffect(() => { refresh(); }, [refresh]);

  const isWishlisted = (productId) => productIds.has(productId);

  const toggle = async (productId) => {
    if (!isAuthenticated) return { requiresLogin: true };
    const next = new Set(productIds);
    if (next.has(productId)) {
      next.delete(productId);
      setProductIds(next);
      await wishlistApi.remove(productId);
    } else {
      next.add(productId);
      setProductIds(next);
      await wishlistApi.add(productId);
    }
    return { requiresLogin: false };
  };

  return (
    <WishlistContext.Provider value={{ isWishlisted, toggle, refresh }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
