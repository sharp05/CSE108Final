import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SlidingNumber } from '@/components/animate-ui/primitives/texts/sliding-number';
import { STORE_NAME } from '@/lib/shop';
import { useAuth } from './AuthContext.jsx';
import { useCart } from './CartContext.jsx';

function getLinks(user) {
  if (user?.role === 'admin') return [['/shop', 'Shop'], ['/admin', 'Admin']];
  if (user) return [['/shop', 'Shop'], ['/sell', 'Sell'], ['/closet', 'My closet'], ['/orders', 'Orders']];
  return [['/shop', 'Shop'], ['/sell', 'Sell']];
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart, setIsOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const closeMenu = () => setMenuOpen(false);

  const onLogout = async () => {
    closeMenu();
    await logout();
    navigate('/');
  };

  const links = getLinks(user).map(([to, label]) => (
    <NavLink
      key={to}
      to={to}
      end
      onClick={closeMenu}
      className={({ isActive }) => `py-2 font-bold transition-colors ${isActive ? 'text-tape' : 'hover:text-tape'}`}
    >
      {label}
    </NavLink>
  ));

  const account = user ? (
    <>
      <span className="text-muted max-w-40 truncate">{user.username}</span>
      <button type="button" onClick={onLogout} className="hover:text-tape py-2 text-left font-bold transition-colors">
        Log out
      </button>
    </>
  ) : (
    <>
      <NavLink to="/login" onClick={closeMenu} className="hover:text-tape py-2 font-bold transition-colors">
        Log in
      </NavLink>
      <NavLink to="/signup" onClick={closeMenu} className="text-tape py-2 font-bold">
        Sign up
      </NavLink>
    </>
  );

  return (
    <header className="bg-ink border-line sticky top-0 z-40 border-b">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6">
        <Link to="/" onClick={closeMenu} className="poster text-3xl">
          {STORE_NAME}
        </Link>
        <div className="hidden items-center gap-6 md:flex">{links}</div>
        <div className="ml-auto flex items-center gap-5">
          <div className="hidden items-center gap-5 md:flex">{account}</div>
          {user?.role === 'customer' && (
            <NavLink
              to="/favorites"
              onClick={closeMenu}
              aria-label="Favorites"
              className={({ isActive }) =>
                `grid size-11 place-items-center transition-colors ${isActive ? 'text-tape' : 'hover:text-tape'}`
              }
            >
              <Heart size={20} aria-hidden="true" />
            </NavLink>
          )}
          {user?.role === 'customer' && (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={`Open cart, ${cart.total_items} ${cart.total_items === 1 ? 'item' : 'items'}`}
              className="hover:text-tape flex h-11 items-center gap-2 font-bold transition-colors"
            >
              <ShoppingBag size={20} aria-hidden="true" />
              <SlidingNumber number={cart.total_items} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="-mr-2 grid size-11 place-items-center md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden md:hidden"
          >
            <div className="border-line flex flex-col gap-1 border-t px-4 py-4 text-lg">
              {links}
              {account}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
