import { useEffect } from 'react';
import { STORE_NAME } from '@/lib/shop';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${STORE_NAME}` : STORE_NAME;
  }, [title]);
}
