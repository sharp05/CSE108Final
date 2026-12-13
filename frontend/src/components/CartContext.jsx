import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext();
const EMPTY_CART = { items: [], total_items: 0, subtotal: '0.00' };

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [isOpen, setIsOpen] = useState(false);
  const isCustomer = user?.role === 'customer';

  const reloadCart = useCallback(async () => {
    setCart(await api('/api/cart'));
  }, []);

  useEffect(() => {
    if (!isCustomer) return;
    let active = true;
    api('/api/cart').then(
      (data) => active && setCart(data),
      () => {},
    );
    return () => {
      active = false;
      setCart(EMPTY_CART);
    };
  }, [isCustomer, user?.id]);

  const addItem = async (productId) => {
    await api('/api/cart/items', { method: 'POST', body: { product_id: productId, quantity: 1 } });
    await reloadCart();
    setIsOpen(true);
  };

  const setQuantity = async (itemId, quantity) => {
    await api(`/api/cart/items/${itemId}`, { method: 'PATCH', body: { quantity } });
    await reloadCart();
  };

  const removeItem = async (itemId) => {
    await api(`/api/cart/items/${itemId}`, { method: 'DELETE' });
    await reloadCart();
  };

  return (
    <CartContext.Provider value={{ cart, isOpen, setIsOpen, addItem, setQuantity, removeItem, reloadCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
