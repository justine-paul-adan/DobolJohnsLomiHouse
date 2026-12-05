
import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import CustomerHeader from './components/customer/CustomerHeader.jsx';
import CustomerHero from './components/customer/CustomerHero.jsx';
import CustomerMenu from './components/customer/CustomerMenu.jsx';
import CustomerBenefits from './components/customer/CustomerBenefits.jsx';
import CustomerFooter from './components/customer/CustomerFooter.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';

import CartPage from './pages/customer/CartPage.jsx';
import CheckoutPage from './pages/customer/CheckoutPage.jsx';
import OrderSuccessPage from './pages/customer/OrderSuccessPage.jsx';
import LoginPage from './pages/customer/LoginPage.jsx';
import RegisterPage from './pages/customer/RegisterPage.jsx';
import MyAccountPage from './pages/customer/MyAccountPage.jsx';

function ScrollToTop() {
  const location = useLocation();

  // Let CustomerMenu handle navigation to the Order Menu section.
  useEffect(() => {
    if (location.hash === '#order-menu') {
      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [location.pathname, location.hash]);

  return null;
}

function HomePage() {
  return (
    <>
      <CustomerHero />
      <CustomerMenu />
      <CustomerBenefits />
    </>
  );
}

function App() {
  return (
    <div className="app">
      <ScrollToTop />

      <CustomerHeader />

      <main>
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected customer pages */}
          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="/order-success"
              element={<OrderSuccessPage />}
            />
            <Route
              path="/my-account"
              element={<MyAccountPage />}
            />
          </Route>
        </Routes>
      </main>

      <CustomerFooter />
    </div>
  );
}

export default App;
