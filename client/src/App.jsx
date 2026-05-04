import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, useLocation, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout & Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { AuthProvider } from './context/AuthContext';

// Public Pages
const Home = lazy(() => import('./pages/Home'));
const Shop = lazy(() => import('./pages/Shop'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const SharedWishlist = lazy(() => import('./pages/SharedWishlist'));

// Auth Pages
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const AuthCallback = lazy(() => import('./pages/auth/AuthCallback'));

// Customer Pages
const Checkout = lazy(() => import('./pages/customer/Checkout'));
const OrderSuccess = lazy(() => import('./pages/customer/OrderSuccess'));
const OrderHistory = lazy(() => import('./pages/customer/OrderHistory'));
const OrderDetail = lazy(() => import('./pages/customer/OrderDetail'));
const MyWishlist = lazy(() => import('./pages/customer/MyWishlist'));
const SavedAddresses = lazy(() => import('./pages/customer/SavedAddresses'));
const MyReturns = lazy(() => import('./pages/customer/MyReturns'));
const ProfileSettings = lazy(() => import('./pages/customer/ProfileSettings'));

// Admin Pages
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ProductList = lazy(() => import('./pages/admin/ProductList'));
const AddProduct = lazy(() => import('./pages/admin/AddProduct'));
const EditProduct = lazy(() => import('./pages/admin/EditProduct'));
const AllOrders = lazy(() => import('./pages/admin/AllOrders'));
const AdminOrderDetail = lazy(() => import('./pages/admin/AdminOrderDetail'));
const ReturnRequests = lazy(() => import('./pages/admin/ReturnRequests'));
const Coupons = lazy(() => import('./pages/admin/Coupons'));
const ReviewModeration = lazy(() => import('./pages/admin/ReviewModeration'));
const Customers = lazy(() => import('./pages/admin/Customers'));
const AuditLogs = lazy(() => import('./pages/admin/AuditLogs'));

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
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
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
      </Suspense>
      </AuthProvider>
    </Router>
  );
}

export default App;
