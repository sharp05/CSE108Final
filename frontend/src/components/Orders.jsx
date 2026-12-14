import { useLocation } from 'react-router-dom';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { formatDate, formatPrice } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import OrderStatus from './OrderStatus.jsx';
import { ProductPhoto } from './ProductCard.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

export default function Orders() {
  usePageTitle('Orders');
  const { data, error } = useApi('/api/orders');
  const { state } = useLocation();

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
      <h1 className="poster mb-10 text-7xl">Orders</h1>
      {state?.newOrderId && (
        <p role="status" className="bg-tape text-ink mb-10 rounded-sm px-5 py-4 text-lg font-bold">
          Order #{state.newOrderId} is placed. You can follow its status here.
        </p>
      )}
      <ErrorMessage>{error}</ErrorMessage>
      {data?.count === 0 && (
        <EmptyState title="No orders yet">
          <ActionButton to="/shop">Browse the shop</ActionButton>
        </EmptyState>
      )}
      <ul className="flex flex-col gap-6">
        {data?.orders.map((order) => (
          <li key={order.order_id} className="bg-panel rounded-sm p-5">
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <h2 className="text-lg font-bold">Order #{order.order_id}</h2>
              <OrderStatus status={order.status} />
              <span className="text-muted">{formatDate(order.created_at)}</span>
              <span className="ml-auto text-lg font-bold tabular-nums">{formatPrice(order.total_amount)}</span>
            </div>
            <OrderItems items={order.items} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OrderItems({ items }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.product_id} className="flex items-center gap-4">
          <div className="bg-ink h-16 w-13 shrink-0 overflow-hidden rounded-sm">
            <ProductPhoto product={item} />
          </div>
          <span className="min-w-0 flex-1">
            {item.product_name}
            {item.quantity > 1 && ` (${item.quantity})`}
          </span>
          <span className="tabular-nums">{formatPrice(item.line_total)}</span>
        </li>
      ))}
    </ul>
  );
}
