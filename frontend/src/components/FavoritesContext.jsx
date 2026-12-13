import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { useAuth } from './AuthContext.jsx';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const isCustomer = user?.role === 'customer';

  const reloadFavorites = useCallback(async () => {
    const { products } = await api('/api/favorites');
    setFavorites(products);
  }, []);

  useEffect(() => {
    if (!isCustomer) return;
    let active = true;
    api('/api/favorites').then(
      (data) => active && setFavorites(data.products),
      () => {},
    );
    return () => {
      active = false;
      setFavorites([]);
    };
  }, [isCustomer, user?.id]);

  const isFavorite = (productId) => favorites.some((product) => product.id === productId);

  // Updates the heart right away, then puts it back if the server says no.
  const toggleFavorite = async (product) => {
    const remove = () => setFavorites((current) => current.filter((item) => item.id !== product.id));
    const add = () => setFavorites((current) => [product, ...current.filter((item) => item.id !== product.id)]);
    const wasFavorite = isFavorite(product.id);

    if (wasFavorite) remove();
    else add();
    try {
      await api(`/api/favorites/${product.id}`, { method: wasFavorite ? 'DELETE' : 'PUT' });
    } catch {
      if (wasFavorite) add();
      else remove();
    }
  };

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite, reloadFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
