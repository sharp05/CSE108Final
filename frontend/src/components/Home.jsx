import { useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import ScrollExpand from '@/components/react-bits/ScrollExpand';
import VariableProximity from '@/components/react-bits/VariableProximity';
import heroPhoto from '@/assets/hero.webp';
import rackPhoto from '@/assets/rack.webp';
import { useApi } from '@/hooks/use-api';
import { usePageTitle } from '@/hooks/use-page-title';
import ActionButton from './ActionButton.jsx';
import FlapBoard from './FlapBoard.jsx';
import { ProductGrid } from './ProductCard.jsx';
import { ErrorMessage } from './StatusMessage.jsx';

const HEADLINE = ['Loved then.', 'Wanted now.'];

export default function Home() {
  usePageTitle('');
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { data, error } = useApi('/api/products');
  const newest = data?.products.filter((product) => product.stock > 0).slice(0, 8) ?? [];

  return (
    <>
      <section ref={heroRef} className="relative isolate overflow-hidden">
        <img
          src={heroPhoto}
          alt="A man in sunglasses and an orange and navy striped rugby shirt with jeans, standing in front of large green leaves"
          fetchPriority="high"
          className="h-[58svh] w-full object-cover object-[50%_30%] md:absolute md:inset-y-0 md:right-0 md:-z-10 md:h-full md:w-[52%]"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-8 px-4 pb-14 sm:px-6 md:min-h-[min(84svh,52rem)] md:justify-center md:py-16">
          {/* Letters stretch wider near the cursor (React Bits: VariableProximity) */}
          <h1 className="-mt-20 text-[min(18.5vw,9rem)] leading-[0.86] md:mt-0 md:text-[min(9vw,7.6rem)]">
            {HEADLINE.map((line) => (
              <span key={line} className="block">
                <VariableProximity
                  label={line}
                  containerRef={heroRef}
                  radius={220}
                  falloff="gaussian"
                  fromFontVariationSettings="'wght' 850, 'wdth' 62"
                  toFontVariationSettings="'wght' 900, 'wdth' 118"
                  fromColor="#efe6d2"
                  toColor="#ff5a1f"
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

      <FlapBoard />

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
        <ProductGrid products={newest} animated />
      </section>

      {/* Photo grows to fill the screen as you scroll (React Bits: ScrollExpand) */}
      <section className="mt-16">
        <ScrollExpand
          useWindowScroll
          enabled={!reduceMotion}
          src={rackPhoto}
          alt="Jackets and shirts hanging on a clothing rack"
          startWidth={56}
          startHeight={56}
          startRadius={4}
          scrollDistance={reduceMotion ? 0 : 0.9}
          holdDistance={reduceMotion ? 0 : 0.4}
          overlayScrim={1}
          style={{ height: 'auto' }}
        >
          <h2 className="poster max-w-3xl text-6xl md:text-8xl">Your closet is full of money</h2>
          <p className="mt-6 mb-8 max-w-md text-lg">
            Take a photo, set a price, and say what shape it's in. When someone buys it, the sale shows up in your
            closet.
          </p>
          <ActionButton to="/sell">List an item</ActionButton>
        </ScrollExpand>
      </section>
    </>
  );
}
