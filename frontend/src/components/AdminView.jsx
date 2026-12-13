import { useState } from 'react';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { api } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import { OrderItems } from './Orders.jsx';
import OrderStatus from './OrderStatus.jsx';
import { ProductPhoto } from './ProductCard.jsx';
import SectionTabs from './SectionTabs.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

// The status changes the backend allows from each status
const NEXT_STEPS = {
  placed: [
    ['processing', 'Start processing'],
    ['cancelled', 'Cancel order'],
  ],
  processing: [
    ['shipped', 'Mark shipped'],
    ['cancelled', 'Cancel order'],
  ],
  shipped: [['delivered', 'Mark delivered']],
};

export default function AdminView() {
  usePageTitle('Admin');
  const [tab, setTab] = useState('orders');

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
      <h1 className="poster mb-8 text-7xl">Admin</h1>
      <SectionTabs
        tabs={[
          ['orders', 'Orders'],
          ['products', 'Listings'],
        ]}
        value={tab}
        onChange={setTab}
      >
        {tab === 'orders' ? <AdminOrders /> : <AdminProducts />}
      </SectionTabs>
    </div>
  );
}

// Sends a PATCH, then reloads the list
function usePatch(reload) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const patch = async (path, body) => {
    setBusy(true);
    setError('');
    try {
      await api(path, { method: 'PATCH', body });
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return { busy, patchError: error, patch };
}

function AdminOrders() {
  const { data, error, reload } = useApi('/api/admin/orders');
  const { busy, patchError, patch } = usePatch(reload);
  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data) return null;
  if (data.count === 0) return <EmptyState title="No orders yet" />;

  return (
    <>
      <ErrorMessage className="mb-4">{patchError}</ErrorMessage>
      <ul className="flex flex-col gap-6">
        {data.orders.map((order) => (
          <li key={order.order_id} className="bg-panel rounded-sm p-5">
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <h2 className="text-lg font-bold">Order #{order.order_id}</h2>
              <OrderStatus status={order.status} />
              <span className="text-muted">
                {order.customer.username}, {formatDate(order.created_at)}
              </span>
              <span className="ml-auto text-lg font-bold tabular-nums">{formatPrice(order.total_amount)}</span>
            </div>
            <OrderItems items={order.items} />
            {NEXT_STEPS[order.status] && (
              <div className="mt-5 flex flex-wrap gap-3">
                {NEXT_STEPS[order.status].map(([status, label]) => (
                  <ActionButton
                    key={status}
                    variant={status === 'cancelled' ? 'danger' : 'primary'}
                    disabled={busy}
                    onClick={() => patch(`/api/admin/orders/${order.order_id}/status`, { status })}
                  >
                    {label}
                  </ActionButton>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

function AdminProducts() {
  const { data, error, reload } = useApi('/api/admin/products');
  const { busy, patchError, patch } = usePatch(reload);
  if (error) return <ErrorMessage>{error}</ErrorMessage>;
  if (!data) return null;
  if (data.count === 0) return <EmptyState title="No listings yet" />;

  return (
    <>
      <ErrorMessage className="mb-4">{patchError}</ErrorMessage>
      <ul className="divide-line divide-y">
        {data.products.map((product) => (
          <li key={product.id} className="flex items-center gap-4 py-3 first:pt-0">
            <div
              className={`bg-panel h-16 w-13 shrink-0 overflow-hidden rounded-sm ${product.is_active ? '' : 'opacity-40'}`}
            >
              <ProductPhoto product={product} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">{product.name}</p>
              <p className="text-muted text-sm">
                {formatPrice(product.price)}, {product.stock} left, {product.seller ?? 'store'}
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              aria-label={`${product.is_active ? 'Remove' : 'Restore'} ${product.name}`}
              className={`min-h-11 font-bold ${product.is_active ? 'text-muted hover:text-alert' : 'text-tape'}`}
              onClick={() => patch(`/api/admin/products/${product.id}`, { is_active: !product.is_active })}
            >
              {product.is_active ? 'Remove' : 'Restore'}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
