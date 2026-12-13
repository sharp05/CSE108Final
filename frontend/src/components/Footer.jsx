import { Link } from 'react-router-dom';
import { STORE_NAME } from '@/lib/shop';

export default function Footer() {
  return (
    <footer className="border-line mt-24 border-t">
      <div className="text-muted mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{STORE_NAME} is a CSE 108 class project. Payments are simulated and nothing ships.</p>
        <div className="flex gap-6">
          <Link to="/shop" className="hover:text-paper">
            Shop
          </Link>
          <Link to="/sell" className="hover:text-paper">
            Sell
          </Link>
        </div>
      </div>
    </footer>
  );
}
