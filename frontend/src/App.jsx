import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import AdminView from './components/AdminView.jsx';
import { AuthProvider } from './components/AuthContext.jsx';
import { CartProvider } from './components/CartContext.jsx';
import CartSheet from './components/CartSheet.jsx';
import Checkout from './components/Checkout.jsx';
import Favorites from './components/Favorites.jsx';
import { FavoritesProvider } from './components/FavoritesContext.jsx';
import Footer from './components/Footer.jsx';
import Home from './components/Home.jsx';
import { EditListing, NewListing } from './components/ListingForm.jsx';
import Login from './components/Login.jsx';
import MyCloset from './components/MyCloset.jsx';
import Navbar from './components/Navbar.jsx';
import NotFound from './components/NotFound.jsx';
import Orders from './components/Orders.jsx';
import ProductPage from './components/ProductPage.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Shop from './components/Shop.jsx';
import SignUp from './components/SignUp.jsx';

function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartSheet />
    </div>
  );
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/shop" element={<Shop />} />
                  <Route path="/product/:id" element={<ProductPage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<SignUp />} />

                  <Route element={<ProtectedRoute role="customer" />}>
                    <Route path="/sell" element={<NewListing />} />
                    <Route path="/sell/:id" element={<EditListing />} />
                    <Route path="/closet" element={<MyCloset />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/favorites" element={<Favorites />} />
                  </Route>

                  <Route element={<ProtectedRoute role="admin" />}>
                    <Route path="/admin" element={<AdminView />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </MotionConfig>
  );
}

export default App;
