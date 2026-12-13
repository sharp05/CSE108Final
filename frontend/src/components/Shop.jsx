import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import {
  Tabs,
  TabsHighlight,
  TabsHighlightItem,
  TabsList,
  TabsTrigger,
} from '@/components/animate-ui/primitives/animate/tabs';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { CATEGORIES, CONDITIONS, SIZES } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import { ProductGrid } from './ProductCard.jsx';
import { EmptyState, ErrorMessage } from './StatusMessage.jsx';

export default function Shop() {
  usePageTitle('Shop');
  // Filters live in the URL, so a filtered page can be shared or refreshed.
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const { data, error, loading } = useApi(`/api/products${query ? `?${query}` : ''}`);
  const seller = params.get('seller');
  const category = params.get('category') ?? 'All';

  const setFilter = (name, value) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
      <h1 className="poster text-7xl break-words">{seller ? `${seller}'s closet` : 'Shop'}</h1>
      {seller && (
        <Link to="/shop" className="text-muted hover:text-paper mt-3 inline-block underline underline-offset-4">
          Back to all sellers
        </Link>
      )}

      <Tabs
        value={category}
        onValueChange={(value) => setFilter('category', value === 'All' ? '' : value)}
        className="mt-8"
      >
        <TabsHighlight className="bg-tape inset-0 rounded-sm">
          <TabsList aria-label="Category" className="-mx-4 flex overflow-x-auto px-4 py-1">
            {['All', ...CATEGORIES].map((name) => (
              <TabsHighlightItem key={name} value={name}>
                <TabsTrigger
                  value={name}
                  aria-selected={category === name}
                  className="data-[state=active]:text-ink min-h-11 px-4 font-bold transition-colors"
                >
                  {name}
                </TabsTrigger>
              </TabsHighlightItem>
            ))}
          </TabsList>
        </TabsHighlight>
      </Tabs>

      <div className="mt-5 mb-10 grid grid-cols-2 gap-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="relative col-span-2 lg:col-span-1">
          <span className="sr-only">Search</span>
          <Search size={18} aria-hidden="true" className="text-muted absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            className="field pl-10"
            placeholder="Search jackets, denim, black..."
            value={params.get('search') ?? ''}
            onChange={(event) => setFilter('search', event.target.value)}
          />
        </label>
        <FilterSelect
          label="Size"
          any="Any size"
          options={SIZES}
          value={params.get('size')}
          onChange={(value) => setFilter('size', value)}
        />
        <FilterSelect
          label="Condition"
          any="Any condition"
          options={CONDITIONS}
          value={params.get('condition')}
          onChange={(value) => setFilter('condition', value)}
        />
        <select
          aria-label="Sort by"
          className="field col-span-2 lg:col-span-1"
          value={params.get('sort') ?? ''}
          onChange={(event) => setFilter('sort', event.target.value)}
        >
          <option value="">Newest first</option>
          <option value="price_low">Price: low to high</option>
          <option value="price_high">Price: high to low</option>
        </select>
      </div>

      <ErrorMessage>{error}</ErrorMessage>
      {data?.products.length === 0 && (
        <EmptyState title="Nothing matches">
          <p className="text-muted">Try a different size or category.</p>
          <ActionButton variant="outline" onClick={() => setParams({})}>
            Clear filters
          </ActionButton>
        </EmptyState>
      )}
      {data && (
        <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
          <p className="sr-only" role="status">
            {data.count} items
          </p>
          <ProductGrid products={data.products} />
        </div>
      )}
    </div>
  );
}

function FilterSelect({ label, any, options, value, onChange }) {
  return (
    <select aria-label={label} className="field" value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
      <option value="">{any}</option>
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  );
}
