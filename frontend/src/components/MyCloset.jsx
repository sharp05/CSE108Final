import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { api } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import OrderStatus from './OrderStatus.jsx';
import { ProductPhoto } from './ProductCard.jsx';
import SectionTabs from './SectionTabs.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

export default function MyCloset() {
  usePageTitle('My closet');
  const [tab, setTab] = useState('listings');

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="poster text-7xl">My closet</h1>
        <ActionButton to="/sell">List an item</ActionButton>
      </div>
      <SectionTabs
        tabs={[
          ['listings', 'For sale'],
          ['sales', 'Sold'],
        ]}
        value={tab}
        onChange={setTab}
      >
        {tab === 'listings' ? <Listings /> : <Sales />}
      </SectionTabs>
    </div>
  );
}

function Listings() {
  const { data, error, reload } = useApi('/api/listings');
  const [removing, setRemoving] = useState(null);
  const [removeError, setRemoveError] = useState('');

  const onRemove = async () => {
    setRemoveError('');
    try {
      await api(`/api/listings/${removing.id}`, { method: 'DELETE' });
      reload();
    } catch (err) {
      setRemoveError(err.message);
    } finally {
      setRemoving(null);
    }
  };

  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data) return null;
  if (data.count === 0) {
    return (
      <EmptyState title="Nothing for sale yet">
        <p className="text-muted">Items you list show up here, where you can edit or remove them.</p>
      </EmptyState>
    );
  }

  return (
    <>
      <ErrorMessage className="mb-4">{removeError}</ErrorMessage>
      <ul className="divide-line divide-y">
        {data.listings.map((product) => (
          <li key={product.id} className="flex items-center gap-4 py-4 first:pt-0">
            <div className="bg-panel h-24 w-19 shrink-0 overflow-hidden rounded-sm">
              <ProductPhoto product={product} />
            </div>
            <div className="min-w-0 flex-1">
              <Link to={`/product/${product.id}`} className="hover:text-tape font-bold">
                {product.name}
              </Link>
              <p className="text-muted text-sm">
                {formatPrice(product.price)}, {product.stock === 0 ? 'sold out' : `${product.stock} left`}
              </p>
            </div>
            <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-6">
              <Link
                to={`/sell/${product.id}`}
                aria-label={`Edit ${product.name}`}
                className="hover:text-tape flex min-h-11 items-center font-bold"
              >
                Edit
              </Link>
              <button
                type="button"
                aria-label={`Remove ${product.name}`}
                className="text-muted hover:text-alert min-h-11"
                onClick={() => setRemoving(product)}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={onRemove}
        title="Remove this listing?"
        description={`${removing?.name ?? 'This item'} will disappear from the shop. Past sales are kept.`}
        confirmLabel="Remove listing"
      />
    </>
  );
}

function Sales() {
  const { data, error } = useApi('/api/sales');
  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data) return null;
  if (data.count === 0) {
    return (
      <EmptyState title="No sales yet">
        <p className="text-muted">When someone buys your stuff, you'll see who bought it and what you made.</p>
      </EmptyState>
    );
  }

  return (
    <>
      <p className="mb-8 text-xl">
        You've made <strong className="text-tape font-extrabold">{formatPrice(data.total_earned)}</strong> so far.
      </p>
      <ul className="divide-line divide-y">
        {data.sales.map((sale) => (
          <li key={sale.id} className="flex items-center gap-4 py-4 first:pt-0">
            <div className="bg-panel h-24 w-19 shrink-0 overflow-hidden rounded-sm">
              <ProductPhoto product={sale} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">
                {sale.product_name}
                {sale.quantity > 1 && ` (${sale.quantity})`}
              </p>
              <p className="text-muted text-sm">
                Bought by {sale.buyer} on {formatDate(sale.created_at)}
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <span className="font-bold tabular-nums">{formatPrice(sale.line_total)}</span>
              <OrderStatus status={sale.status} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
