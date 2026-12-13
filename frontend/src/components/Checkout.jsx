import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Wallet } from 'lucide-react';
import { usePageTitle } from '@/hooks/use-page-title';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import { useCart } from './CartContext.jsx';
import { ProductPhoto } from './ProductCard.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

const METHODS = [
  ['demo_card', 'Demo card', CreditCard],
  ['demo_wallet', 'Demo wallet', Wallet],
];

export default function Checkout() {
  usePageTitle('Checkout');
  const { cart, reloadCart } = useCart();
  const navigate = useNavigate();
  const [method, setMethod] = useState('demo_card');
  const [decline, setDecline] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const onPay = async () => {
    setBusy(true);
    setError('');
    try {
      const { order } = await api('/api/orders/checkout', {
        method: 'POST',
        body: { payment_method: method, simulate_result: decline ? 'declined' : 'approved' },
      });
      navigate('/orders', { state: { newOrderId: order.order_id } });
    } catch (err) {
      setError(err.status === 402 ? 'Payment declined. Your cart is unchanged, so you can try again.' : err.message);
      setBusy(false);
    }
    // Empties the cart after a sale, or shows the latest stock next to an error.
    reloadCart().catch(() => {});
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6">
      <h1 className="poster mb-10 text-7xl">Checkout</h1>
      {cart.items.length === 0 ? (
        <EmptyState title="Your cart is empty">
          <ActionButton to="/shop">Browse the shop</ActionButton>
        </EmptyState>
      ) : (
        <div className="grid gap-12 md:grid-cols-[3fr_2fr]">
          <ul className="divide-line divide-y">
            {cart.items.map((item) => (
              <li key={item.cart_item_id} className="flex items-center gap-4 py-4 first:pt-0">
                <div className="bg-panel h-24 w-19 shrink-0 overflow-hidden rounded-sm">
                  <ProductPhoto product={item.product} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.product.name}</p>
                  <p className="text-muted text-sm">
                    {item.product.size && `Size ${item.product.size}, `}quantity {item.quantity}
                  </p>
                </div>
                <p className="font-bold tabular-nums">{formatPrice(item.subtotal)}</p>
              </li>
            ))}
          </ul>

          <div className="bg-panel h-fit rounded-sm p-6">
            <fieldset>
              <legend className="mb-3 text-lg font-bold">Pay with</legend>
              <div className="grid gap-2">
                {METHODS.map(([value, label, Icon]) => (
                  <label
                    key={value}
                    className="border-line has-checked:border-tape flex min-h-12 cursor-pointer items-center gap-3 rounded-sm border px-4"
                  >
                    <input
                      type="radio"
                      name="method"
                      value={value}
                      checked={method === value}
                      onChange={() => setMethod(value)}
                      className="accent-tape"
                    />
                    <Icon size={18} aria-hidden="true" />
                    <span className="font-bold">{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="text-muted mt-3 text-sm">This is a class project, so no real payment is taken.</p>
            <label className="mt-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={decline}
                onChange={(event) => setDecline(event.target.checked)}
                className="accent-tape size-4"
              />
              Pretend the payment gets declined
            </label>
            <div className="border-line mt-4 flex justify-between border-t pt-5 text-xl font-bold">
              <span>Total</span>
              <span className="tabular-nums">{formatPrice(cart.subtotal)}</span>
            </div>
            <ErrorMessage className="mt-4">{error}</ErrorMessage>
            <ActionButton className="mt-5 w-full" disabled={busy} onClick={onPay}>
              {busy ? 'Placing order...' : 'Place order'}
            </ActionButton>
          </div>
        </div>
      )}
    </div>
  );
}
