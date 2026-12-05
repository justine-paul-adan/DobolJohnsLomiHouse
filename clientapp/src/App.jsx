
import { Routes, Route } from 'react-router-dom';

import CustomerHeader from './components/customer/CustomerHeader.jsx';
import CustomerHero from './components/customer/CustomerHero.jsx';
import CustomerMenu from './components/customer/CustomerMenu.jsx';
import CustomerBenefits from './components/customer/CustomerBenefits.jsx';
import CustomerFooter from './components/customer/CustomerFooter.jsx';

import CartPage from './pages/customer/CartPage.jsx';
import CheckoutPage from './pages/customer/CheckoutPage.jsx';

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
          <Route path="/" element={<HomePage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
        </Routes>
      </main>

      <CustomerFooter />
    </div>
  );
}

export default App;
