import SplitFlapText from '@/components/react-bits/SplitFlapText';
import { useMediaQuery } from '@/hooks/use-media-query';
import { CATEGORIES } from '@/lib/shop';

// Computers fit a whole phrase (up to 23 letters). Phones show one or two words at a time.
const WIDE = ['BUY, WEAR, SELL, REPEAT', 'TOPS, HOODIES, JACKETS', 'PANTS, SHOES, AND MORE'];
const NARROW = ['BUY IT', 'WEAR IT', 'SELL IT', ...CATEGORIES.map((category) => category.toUpperCase())];

// Old train-station board that flips between words (React Bits: SplitFlapText)
export default function FlapBoard() {
  const isWide = useMediaQuery('(min-width: 48rem)');

  return (
    <div className="denim flex justify-center overflow-hidden py-8" aria-hidden="true">
      <SplitFlapText
        key={isWide ? 'wide' : 'narrow'}
        words={isWide ? WIDE : NARROW}
        padTo={isWide ? 23 : 11}
        fontSize={isWide ? 'round(down, min(4.6vw, 3.9rem), 1px)' : 'round(down, 9.4vw, 1px)'}
        align="center"
        charset="alpha"
        flipsPerChar={5}
        stagger={0.035}
        cycleDelay={2600}
        gap="0.06em"
        tileRadius={3}
        tileColor="var(--color-ink)"
        textColor="var(--color-paper)"
        style={{ fontFamily: 'var(--font-sans)', fontVariationSettings: "'wght' 800, 'wdth' 75", letterSpacing: 0 }}
      />
    </div>
  );
}
