
import { Routes, Route } from 'react-router-dom';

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
          </Route>
        </Routes>
      </main>

      <CustomerFooter />
    </div>
  );
}

export default App;
