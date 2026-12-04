import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";

import ProtectedRoute from "./routes/ProtectedRoute";

import CustomerLayout from "./layouts/CustomerLayout";
import TellerLayout from "./layouts/TellerLayout";
import AdminLayout from "./layouts/AdminLayout";
import HomePage from "./pages/customer/HomePage";
import CartPage from "./pages/customer/CartPage";
import CheckoutPage from "./pages/customer/CheckoutPage";
import MyOrdersPage from "./pages/customer/MyOrdersPage";
import TrackOrderPage from "./pages/customer/TrackOrderPage";
import ProfilePage from "./pages/customer/ProfilePage";
import TellerDashboardPage from "./pages/teller/TellerDashboardPage";
import TellerOrdersPage from "./pages/teller/TellerOrdersPage";
import PosPage from "./pages/teller/PosPage";
import TellerPaymentsPage from "./pages/teller/TellerPaymentsPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminMenuPage from "./pages/admin/AdminMenuPage";
import AdminCategoriesPage from "./pages/admin/AdminCategoriesPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminPaymentsPage from "./pages/admin/AdminPaymentsPage";
import AdminReportsPage from "./pages/admin/AdminReportsPage";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer Routes */}
        <Route element={<ProtectedRoute allowedRoles={["Customer"]} />}>
          <Route element={<CustomerLayout />}>
            <Route index element={<HomePage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="my-orders" element={<MyOrdersPage />} />
            <Route
              path="track-order/:orderNumber"
              element={<TrackOrderPage />}
            />
            <Route path="profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Teller Routes */}
        <Route element={<ProtectedRoute allowedRoles={["Teller"]} />}>
          <Route path="/teller" element={<TellerLayout />}>
            <Route index element={<TellerDashboardPage />} />
            <Route path="orders" element={<TellerOrdersPage />} />
            <Route path="pos" element={<PosPage />} />{" "}
            <Route path="payments" element={<TellerPaymentsPage />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="menu" element={<AdminMenuPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
          </Route>
        </Route>

        {/* Unknown Routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
