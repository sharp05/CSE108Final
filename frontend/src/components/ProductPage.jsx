import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ClickSpark from '@/components/react-bits/ClickSpark';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { formatPrice } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import { useAuth } from './AuthContext.jsx';
import { useCart } from './CartContext.jsx';
import FavoriteButton from './FavoriteButton.jsx';
import { ProductGrid, ProductPhoto } from './ProductCard.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

export default function ProductPage() {
  const { id } = useParams();
  // The key gives each product a fresh page instead of briefly showing the last one.
  return <ProductDetails key={id} id={id} />;
}

function ProductDetails({ id }) {
  const { data: product, error } = useApi(`/api/products/${id}`);
  usePageTitle(product?.name ?? 'Item');

  if (error) {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <EmptyState title={error}>
          <ActionButton to="/shop">Browse the shop</ActionButton>
        </EmptyState>
      </div>
    );
  }
  if (!product) return <div className="min-h-[70vh]" />;

  const facts = [
    ['Size', product.size],
    ['Condition', product.condition],
    ['Category', product.category],
  ].filter(([, value]) => value);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 md:pt-12">
      <div className="grid gap-8 md:grid-cols-2 lg:gap-16">
        <div className="bg-panel aspect-4/5 overflow-hidden rounded-sm">
          <ProductPhoto product={product} />
        </div>
        <div className="flex flex-col items-start md:py-6">
          <h1 className="poster text-6xl lg:text-7xl">{product.name}</h1>
          <div className="mt-6 flex items-center gap-4">
            <p className="bg-tape text-ink rounded-sm px-4 py-2 text-3xl font-extrabold tabular-nums">
              {formatPrice(product.price)}
            </p>
            <FavoriteButton product={product} className="border-line hover:border-paper size-12 rounded-sm border" />
          </div>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
            {facts.map(([name, value]) => (
              <div key={name}>
                <dt className="text-muted text-sm">{name}</dt>
                <dd className="text-denim text-lg font-bold">{value}</dd>
              </div>
            ))}
          </dl>
          {product.description && (
            <p className="mt-8 max-w-prose text-lg whitespace-pre-line">{product.description}</p>
          )}
          <BuyButton product={product} />
          {product.seller && (
            <p className="text-muted mt-8">
              Sold by{' '}
              <Link
                to={`/shop?seller=${product.seller}`}
                className="text-paper hover:text-tape font-bold underline underline-offset-4"
              >
                {product.seller}
              </Link>
            </p>
          )}
        </div>
      </div>
      {product.seller && <MoreFromSeller product={product} />}
    </div>
  );
}

function BuyButton({ product }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user?.role === 'admin') return null;
  if (user && user.username === product.seller) {
    return (
      <ActionButton to={`/sell/${product.id}`} variant="outline" className="mt-8">
        Edit your listing
      </ActionButton>
    );
  }

  const onAdd = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/product/${product.id}` } });
      return;
    }
    setBusy(true);
    setError('');
    try {
      await addItem(product.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 w-full max-w-sm">
      <ClickSpark sparkColor="#ff5a1f" sparkCount={10} sparkRadius={40} style={{ height: 'auto' }}>
        <ActionButton className="w-full text-lg" disabled={busy || product.stock === 0} onClick={onAdd}>
          {product.stock === 0 ? 'Sold out' : 'Add to cart'}
        </ActionButton>
      </ClickSpark>
      {product.stock > 0 && (
        <p className="text-muted mt-3">{product.stock === 1 ? 'Only one available' : `${product.stock} available`}</p>
      )}
      <ErrorMessage className="mt-3">{error}</ErrorMessage>
    </div>
  );
}

function MoreFromSeller({ product }) {
  const { data } = useApi(`/api/products?seller=${product.seller}`);
  const others = data?.products.filter((item) => item.id !== product.id && item.stock > 0).slice(0, 4) ?? [];
  if (others.length === 0) return null;

  return (
    <section className="mt-24">
      <h2 className="poster mb-8 text-5xl break-words">More from {product.seller}</h2>
      <ProductGrid products={others} />
    </section>
  );
}
