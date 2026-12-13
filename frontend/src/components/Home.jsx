import { useRef } from 'react';
import { Link } from 'react-router-dom';
import ScrollVelocity from '@/components/react-bits/ScrollVelocity';
import VariableProximity from '@/components/react-bits/VariableProximity';
import heroPhoto from '@/assets/hero.webp';
import rackPhoto from '@/assets/rack.webp';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import { CATEGORIES } from '@/lib/shop';
import ActionButton from './ActionButton.jsx';
import { ProductGrid } from './ProductCard.jsx';
import { ErrorMessage } from './StatusMessage.jsx';

const HEADLINE = ['Wear it.', 'Sell it.', 'Repeat.'];

export default function Home() {
  usePageTitle('');
  const heroRef = useRef(null);
  const { data, error } = useApi('/api/products');
  const newest = data?.products.filter((product) => product.stock > 0).slice(0, 8) ?? [];

  return (
    <>
      <section ref={heroRef} className="relative isolate overflow-hidden">
        <img
          src={heroPhoto}
          alt="A man in a black jacket with a yellow lining reaching toward the camera"
          fetchPriority="high"
          className="h-[58svh] w-full object-cover object-[45%_28%] md:absolute md:inset-y-0 md:right-0 md:-z-10 md:h-full md:w-[52%]"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 pb-14 sm:px-6 md:min-h-[min(84svh,52rem)] md:justify-center md:py-16">
          {/* Letters stretch wider near the cursor (React Bits: VariableProximity) */}
          <h1 className="-mt-20 text-[clamp(5rem,13.5vw,12.5rem)] leading-[0.86] md:mt-0">
            {HEADLINE.map((line) => (
              <span key={line} className="block">
                <VariableProximity
                  label={line}
                  containerRef={heroRef}
                  radius={220}
                  falloff="gaussian"
                  fromFontVariationSettings="'wght' 850, 'wdth' 62"
                  toFontVariationSettings="'wght' 900, 'wdth' 118"
                  fromColor="#f3f1ec"
                  toColor="#ffc91f"
                />
              </span>
            ))}
          </h1>
          <p className="max-w-sm text-lg">
            Secondhand streetwear, straight from the people who wore it. List yours in about a minute.
          </p>
          <div className="flex flex-wrap gap-3">
            <ActionButton to="/shop">Shop now</ActionButton>
            <ActionButton to="/sell" variant="outline" className="bg-ink">
              Sell something
            </ActionButton>
          </div>
        </div>
      </section>

      {/* Tape measure that speeds up as you scroll (React Bits: ScrollVelocity) */}
      <div className="tape overflow-hidden pt-5 pb-2" aria-hidden="true">
        <ScrollVelocity
          texts={[`${CATEGORIES.join('   /   ')}   /  `]}
          velocity={40}
          numCopies={8}
          className="poster whitespace-pre"
          fontSize="2.5rem"
          scrollerStyle={{ filter: 'none' }}
        />
      </div>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="poster text-6xl">Just listed</h2>
          <Link to="/shop" className="hover:text-tape font-bold underline underline-offset-4">
            See everything
          </Link>
        </div>
        <ErrorMessage>{error}</ErrorMessage>
        {data && newest.length === 0 && (
          <p className="text-muted">Nothing listed yet. Be the first to sell something.</p>
        )}
        <ProductGrid products={newest} />
      </section>

      <section className="bg-panel mt-24 grid md:grid-cols-2">
        <img
          src={rackPhoto}
          alt="Jackets and shirts hanging on a clothing rack"
          loading="lazy"
          className="h-72 w-full object-cover md:h-full"
        />
        <div className="flex flex-col items-start gap-6 px-4 py-14 sm:px-10 md:py-24 lg:px-16">
          <h2 className="poster text-6xl">Your closet is full of money</h2>
          <p className="max-w-md text-lg">
            Take a photo, set a price, and say what shape it's in. When someone buys it, the sale shows up in your
            closet.
          </p>
          <ActionButton to="/sell">List an item</ActionButton>
        </div>
      </section>
    </>
  );
}
