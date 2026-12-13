import { useEffect, useState } from 'react';
import { usePageTitle } from '@/hooks/use-page-title';
import ActionButton from './ActionButton.jsx';
import { useFavorites } from './FavoritesContext.jsx';
import { ProductGrid } from './ProductCard.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

export default function Favorites() {
  usePageTitle('Favorites');
  const { favorites, reloadFavorites } = useFavorites();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Reload on each visit so prices and sold-out labels are current.
  useEffect(() => {
    reloadFavorites()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [reloadFavorites]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <h1 className="poster mb-10 text-7xl">Favorites</h1>
      <ErrorMessage className="mb-6">{error}</ErrorMessage>
      {!loading && !error && favorites.length === 0 && (
        <EmptyState title="Nothing saved yet">
          <p className="text-muted">Tap the heart on anything you like and it'll show up here.</p>
          <ActionButton to="/shop">Browse the shop</ActionButton>
        </EmptyState>
      )}
      <ProductGrid products={favorites} />
    </div>
  );
}
