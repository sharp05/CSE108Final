import { Link } from 'react-router-dom';
import { formatPrice } from '@/lib/shop';
import FavoriteButton from './FavoriteButton.jsx';

export default function ProductCard({ product }) {
  const soldOut = product.stock === 0;

  return (
    <div className="relative">
      <Link to={`/product/${product.id}`} className="group block">
        <div className="bg-panel relative aspect-4/5 overflow-hidden rounded-sm">
          <ProductPhoto
            product={product}
            className={`transition-transform duration-500 ease-out group-hover:scale-105 ${soldOut ? 'opacity-40' : ''}`}
          />
          {soldOut && <span className="poster absolute inset-0 grid place-items-center text-5xl">Sold</span>}
        </div>
        <div className="mt-3 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="group-hover:text-tape leading-snug font-bold transition-colors">{product.name}</h3>
            <p className="text-muted mt-0.5 text-sm">{[product.size, product.condition].filter(Boolean).join(', ')}</p>
          </div>
          <p className="font-bold tabular-nums">{formatPrice(product.price)}</p>
        </div>
      </Link>
      <FavoriteButton product={product} className="bg-ink/80 absolute top-2 right-2 rounded-sm" />
    </div>
  );
}

export function ProductPhoto({ product, className = '' }) {
  if (!product.image_url) {
    return <div className="text-muted grid size-full place-items-center p-2 text-center text-sm">No photo</div>;
  }
  return (
    <img
      src={product.image_url}
      alt={product.name ?? product.product_name}
      loading="lazy"
      className={`size-full object-cover ${className}`}
    />
  );
}

export function ProductGrid({ products }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
