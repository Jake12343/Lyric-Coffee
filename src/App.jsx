import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import CartDrawer from './components/cart/CartDrawer';
import Footer from './sections/Footer';

// Landing page sections
import Hero from './sections/Hero';
import Products from './sections/Products';
import Story from './sections/Story';
import WhyLyric from './sections/WhyLyric';
import Testimonials from './sections/Testimonials';
import Newsletter from './sections/Newsletter';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import CartPage from './pages/CartPage';
import CheckoutSuccessPage from './pages/CheckoutSuccessPage';
import SubscribePage from './pages/SubscribePage';

// Account
import AccountLayout from './pages/account/AccountLayout';
import ProfilePage from './pages/account/ProfilePage';
import OrdersPage from './pages/account/OrdersPage';
import SubscriptionsPage from './pages/account/SubscriptionsPage';
import InvoicesPage from './pages/account/InvoicesPage';

// Admin
import AdminLayout from './pages/admin/AdminLayout';
import DashboardPage from './pages/admin/DashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminSubscriptionsPage from './pages/admin/AdminSubscriptionsPage';
import AdminCouponsPage from './pages/admin/AdminCouponsPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminInvoicesPage from './pages/admin/AdminInvoicesPage';

function HomePage() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main>
        <Hero />
        <Products />
        <Story />
        <WhyLyric />
        <Testimonials />
        <Newsletter />
      </main>
      <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Navbar />
          <CartDrawer />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout/success" element={<CheckoutSuccessPage />} />
            <Route path="/subscribe" element={<SubscribePage />} />

            <Route path="/account" element={<AccountLayout />}>
              <Route index element={<ProfilePage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="invoices" element={<InvoicesPage />} />
            </Route>

            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
              <Route path="invoices" element={<AdminInvoicesPage />} />
              <Route path="coupons" element={<AdminCouponsPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
            </Route>
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
