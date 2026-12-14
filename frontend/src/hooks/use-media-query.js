import { useSyncExternalStore } from 'react';

// True while a CSS media query matches, e.g. useMediaQuery('(min-width: 48rem)')
export function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
  );
}
