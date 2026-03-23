import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const Layout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-eva-surface text-eva-on-surface font-sans">
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

// Placeholder components for routing
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center flex-col gap-6 pt-20">
    <h1 className="text-5xl font-serif text-eva-on-surface">404</h1>
    <p className="text-eva-on-surface-variant text-lg">The page you were looking for doesn't exist.</p>
    <a href="/" className="btn-primary">Return Home</a>
  </div>
);

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Toaster position="top-right" 
        toastOptions={{
          style: {
            background: '#fbf9f4',
            color: '#1b1c19',
            border: '1px solid #d1c5b4',
          },
        }} 
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="shop/:category" element={<Shop />} />
          <Route path="product/:id" element={<ProductDetail />} />
          <Route path="cart" element={<Cart />} />
          {/* Missing pages placeholder */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
