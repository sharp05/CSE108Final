import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetOverlay, SheetPortal, SheetTitle,
} from '@/components/animate-ui/primitives/radix/sheet';
import { SlidingNumber } from '@/components/animate-ui/primitives/texts/sliding-number';
import { formatPrice } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import { useCart } from './CartContext.jsx';
import { ProductPhoto } from './ProductCard.jsx';
import { ErrorMessage } from './StatusMessage.jsx';

export default function CartSheet() {
  const { cart, isOpen, setIsOpen } = useCart();
  const navigate = useNavigate();

  const goTo = (path) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetPortal>
        <SheetOverlay className="fixed inset-0 z-50 bg-black/70" />
        <SheetContent className="bg-ink border-line z-50 flex w-full max-w-md flex-col border-l">
          <div className="flex items-center justify-between px-5 pt-5 pb-4">
            <SheetTitle className="poster text-4xl">Your cart</SheetTitle>
            <SheetClose aria-label="Close cart" className="hover:text-tape grid size-11 place-items-center">
              <X aria-hidden="true" />
            </SheetClose>
          </div>
          <SheetDescription className="sr-only">Items you have added, with quantities and total.</SheetDescription>

          {cart.items.length === 0 ? (
            <div className="flex flex-col items-start gap-4 px-5 py-6">
              <p className="text-muted">Nothing in here yet.</p>
              <ActionButton onClick={() => goTo('/shop')}>Browse the shop</ActionButton>
            </div>
          ) : (
            <>
              <ul className="divide-line flex-1 divide-y overflow-y-auto px-5">
                {cart.items.map((item) => (
                  <CartRow key={item.cart_item_id} item={item} />
                ))}
              </ul>
              <div className="border-line border-t p-5">
                <div className="mb-4 flex items-center justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="flex items-center">
                    $<SlidingNumber number={Number(cart.subtotal)} decimalPlaces={2} initiallyStable />
                  </span>
                </div>
                <ActionButton className="w-full" onClick={() => goTo('/checkout')}>
                  Check out
                </ActionButton>
              </div>
            </>
          )}
        </SheetContent>
      </SheetPortal>
    </Sheet>
  );
}

function CartRow({ item }) {
  const { setQuantity, removeItem } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { product, quantity } = item;

  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const stepButton = 'grid size-11 place-items-center hover:text-tape disabled:opacity-30';

  return (
    <li className="flex gap-4 py-4">
      <div className="bg-panel h-28 w-22 shrink-0 overflow-hidden rounded-sm">
        <ProductPhoto product={product} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <p className="font-bold">{product.name}</p>
          <p className="font-bold tabular-nums">{formatPrice(item.subtotal)}</p>
        </div>
        {product.size && <p className="text-muted text-sm">Size {product.size}</p>}
        {!product.is_active && <ErrorMessage className="text-sm">No longer for sale. Remove it to check out.</ErrorMessage>}
        <div className="mt-auto flex items-center justify-between">
          <div className="-ml-3 flex items-center">
            <button
              type="button"
              className={stepButton}
              aria-label={`One fewer ${product.name}`}
              disabled={busy || quantity <= 1}
              onClick={() => run(() => setQuantity(item.cart_item_id, quantity - 1))}
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span className="w-6 text-center font-bold tabular-nums">{quantity}</span>
            <button
              type="button"
              className={stepButton}
              aria-label={`One more ${product.name}`}
              disabled={busy || quantity >= product.stock}
              onClick={() => run(() => setQuantity(item.cart_item_id, quantity + 1))}
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            disabled={busy}
            className="text-muted hover:text-paper min-h-11 text-sm underline underline-offset-4"
            onClick={() => run(() => removeItem(item.cart_item_id))}
          >
            Remove
          </button>
        </div>
        <ErrorMessage className="text-sm">{error}</ErrorMessage>
      </div>
    </li>
  );
}
