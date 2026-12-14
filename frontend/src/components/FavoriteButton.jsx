import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAnimate, useReducedMotion } from 'motion/react';
import { Button } from '@/components/animate-ui/primitives/buttons/button';
import ClickSpark from '@/components/react-bits/ClickSpark';
import { cn } from '@/lib/utils';
import { useAuth } from './AuthContext.jsx';
import { useFavorites } from './FavoritesContext.jsx';

export default function FavoriteButton({ product, className }) {
  const { user } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const location = useLocation();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [heartRef, animate] = useAnimate();
  const reduceMotion = useReducedMotion();
  const saved = isFavorite(product.id);

  // Admins don't shop, and sellers don't need to save their own items.
  if (user?.role === 'admin' || (user && user.username === product.seller)) return null;

  const onClick = async () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    if (!saved && !reduceMotion) animate(heartRef.current, { scale: [1, 1.6, 1] }, { duration: 0.4 });
    setBusy(true);
    await toggleFavorite(product);
    setBusy(false);
  };

  return (
    <div className={cn('size-11', className)}>
      {/* Sparks only when saving, not when removing (React Bits: ClickSpark) */}
      <ClickSpark sparkColor="#ff5a1f" sparkCount={10} sparkRadius={40} disabled={saved || !user}>
        <Button
          type="button"
          tapScale={0.8}
          hoverScale={1.1}
          disabled={busy}
          onClick={onClick}
          aria-label={`Save ${product.name} to favorites`}
          aria-pressed={saved}
          className="grid size-full place-items-center"
        >
          <span ref={heartRef} aria-hidden="true">
            <Heart size={20} className={saved ? 'fill-tape text-tape' : 'text-paper'} />
          </span>
        </Button>
      </ClickSpark>
    </div>
  );
}
