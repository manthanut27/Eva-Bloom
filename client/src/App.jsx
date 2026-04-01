import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout & Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { AuthProvider } from './context/AuthContext';

// Public Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import SharedWishlist from './pages/SharedWishlist';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import AuthCallback from './pages/auth/AuthCallback';

// Customer Pages
import Checkout from './pages/customer/Checkout';
import OrderSuccess from './pages/customer/OrderSuccess';
import OrderHistory from './pages/customer/OrderHistory';
import OrderDetail from './pages/customer/OrderDetail';
import MyWishlist from './pages/customer/MyWishlist';
import SavedAddresses from './pages/customer/SavedAddresses';
import MyReturns from './pages/customer/MyReturns';
import ProfileSettings from './pages/customer/ProfileSettings';

// Admin Pages
import Dashboard from './pages/admin/Dashboard';
import ProductList from './pages/admin/ProductList';
import AddProduct from './pages/admin/AddProduct';
import EditProduct from './pages/admin/EditProduct';
import AllOrders from './pages/admin/AllOrders';
import AdminOrderDetail from './pages/admin/AdminOrderDetail';
import ReturnRequests from './pages/admin/ReturnRequests';
import Coupons from './pages/admin/Coupons';
import ReviewModeration from './pages/admin/ReviewModeration';
import Customers from './pages/admin/Customers';
import AuditLogs from './pages/admin/AuditLogs';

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

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-eva-surface text-eva-on-surface font-sans">
      {/* Admin Sidebar could go here */}
      <div className="w-64 bg-eva-surface-container-low border-r border-eva-outline-variant p-6 hidden md:block">
        <h2 className="text-xl font-serif mb-8 text-eva-primary">Eva Bloom Admin</h2>
        <nav className="space-y-2 text-sm">
          <Link to="/admin/dashboard" className="block py-2 hover:text-eva-primary transition-colors">Dashboard</Link>
          <Link to="/admin/products" className="block py-2 hover:text-eva-primary transition-colors">Products</Link>
          <Link to="/admin/orders" className="block py-2 hover:text-eva-primary transition-colors">Orders</Link>
          <Link to="/admin/returns" className="block py-2 hover:text-eva-primary transition-colors">Returns</Link>
          <Link to="/admin/coupons" className="block py-2 hover:text-eva-primary transition-colors">Coupons</Link>
          <Link to="/admin/reviews" className="block py-2 hover:text-eva-primary transition-colors">Reviews</Link>
          <Link to="/admin/customers" className="block py-2 hover:text-eva-primary transition-colors">Customers</Link>
        </nav>
      </div>
      <main className="flex-grow p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
};

const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center flex-col gap-6 pt-20">
    <h1 className="text-5xl font-serif text-eva-on-surface">404</h1>
    <p className="text-eva-on-surface-variant text-lg">The page you were looking for doesn't exist.</p>
    <Link to="/" className="btn-primary">Return Home</Link>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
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
        {/* Main Layout containing Navbar/Footer */}
        <Route path="/" element={<Layout />}>
          
          {/* Public Pages */}
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="shop/:category" element={<Shop />} />
          <Route path="product/:id" element={<ProductDetail />} />
          
          <Route path="wishlist/:token" element={<SharedWishlist />} />
          
          {/* Auth Pages */}
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="reset-password" element={<ResetPassword />} />

          {/* Protected Customer Pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="order-success" element={<OrderSuccess />} />
            <Route path="account/orders" element={<OrderHistory />} />
            <Route path="account/orders/:id" element={<OrderDetail />} />
            <Route path="account/wishlist" element={<MyWishlist />} />
            <Route path="account/addresses" element={<SavedAddresses />} />
            <Route path="account/returns" element={<MyReturns />} />
            <Route path="account/profile" element={<ProfileSettings />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin Dashboard Layout */}
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="products" element={<ProductList />} />
            <Route path="products/new" element={<AddProduct />} />
            <Route path="products/:id/edit" element={<EditProduct />} />
            <Route path="orders" element={<AllOrders />} />
            <Route path="orders/:id" element={<AdminOrderDetail />} />
            <Route path="returns" element={<ReturnRequests />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="reviews" element={<ReviewModeration />} />
            <Route path="customers" element={<Customers />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route index element={<Dashboard />} />
          </Route>
        </Route>

        {/* OAuth Callback — no layout wrapper needed */}
        <Route path="/auth/callback" element={<AuthCallback />} />
        
      </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
