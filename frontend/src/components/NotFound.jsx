import { usePageTitle } from '@/hooks/use-page-title';
import ActionButton from './ActionButton.jsx';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-24 sm:px-6">
      <h1 className="poster text-7xl">This page doesn't exist</h1>
      <ActionButton to="/shop">Browse the shop</ActionButton>
    </div>
  );
}
