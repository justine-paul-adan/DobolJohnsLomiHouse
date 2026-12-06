
import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import CustomerHeader from "./components/customer/CustomerHeader.jsx";
import CustomerHero from "./components/customer/CustomerHero.jsx";
import CustomerMenu from "./components/customer/CustomerMenu.jsx";
import CustomerBenefits from "./components/customer/CustomerBenefits.jsx";
import CustomerFooter from "./components/customer/CustomerFooter.jsx";

import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

import AdminLayout from "./layouts/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import AdminMenuPage from "./pages/admin/AdminMenuPage.jsx";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage.jsx";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminPaymentsPage from "./pages/admin/AdminPaymentsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";
import AdminAccountPage from "./pages/admin/AdminAccountPage.jsx";

import TellerLayout from "./layouts/TellerLayout.jsx";
import TellerOrdersPage from "./pages/teller/TellerOrdersPage.jsx";
import TellerPOSPage from "./pages/teller/TellerPOSPage.jsx";
import TellerPaymentsPage from "./pages/teller/TellerPaymentsPage.jsx";
import TellerAccountPage from "./pages/teller/TellerAccountPage.jsx";

import CartPage from "./pages/customer/CartPage.jsx";
import CheckoutPage from "./pages/customer/CheckoutPage.jsx";
import OrderSuccessPage from "./pages/customer/OrderSuccessPage.jsx";
import LoginPage from "./pages/customer/LoginPage.jsx";
import RegisterPage from "./pages/customer/RegisterPage.jsx";
import MyAccountPage from "./pages/customer/MyAccountPage.jsx";

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#order-menu") {
      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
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

function CustomerLayout({ children }) {
  return (
    <div className="app">
      <CustomerHeader />

      <main>{children}</main>

      <CustomerFooter />
    </div>
  );
}

function App() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Admin Portal */}
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="menu" element={<AdminMenuPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="account" element={<AdminAccountPage />} />
          </Route>
        </Route>

        {/* Teller Portal */}
        <Route element={<ProtectedRoute allowedRoles={["Teller"]} />}>
          <Route path="/teller" element={<TellerLayout />}>
            <Route path="orders" index element={<TellerOrdersPage />} />
            <Route path="pos" element={<TellerPOSPage />} />
            <Route path="payments" element={<TellerPaymentsPage />} />
            <Route path="account" element={<TellerAccountPage />} />
          </Route>
        </Route>

        {/* Customer Portal */}
        <Route
          path="/"
          element={
            <CustomerLayout>
              <HomePage />
            </CustomerLayout>
          }
        />

        <Route
          path="/login"
          element={
            <CustomerLayout>
              <LoginPage />
            </CustomerLayout>
          }
        />

        <Route
          path="/register"
          element={
            <CustomerLayout>
              <RegisterPage />
            </CustomerLayout>
          }
        />

        {/* Protected Customer Pages */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/cart"
            element={
              <CustomerLayout>
                <CartPage />
              </CustomerLayout>
            }
          />

          <Route
            path="/checkout"
            element={
              <CustomerLayout>
                <CheckoutPage />
              </CustomerLayout>
            }
          />

          <Route
            path="/order-success"
            element={
              <CustomerLayout>
                <OrderSuccessPage />
              </CustomerLayout>
            }
          />

          <Route
            path="/my-account"
            element={
              <CustomerLayout>
                <MyAccountPage />
              </CustomerLayout>
            }
          />
        </Route>
      </Routes>
    </>
  );
}

export default App;
