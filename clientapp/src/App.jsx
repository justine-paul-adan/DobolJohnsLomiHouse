import { BrowserRouter, Routes, Route } from 'react-router-dom';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ProtectedRoute from './routes/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Customer Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Customer']} />}>
          <Route path="/" element={<h1>Customer Dashboard - Coming Soon</h1>} />
        </Route>

        {/* Teller Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Teller']} />}>
          <Route path="/teller" element={<h1>Teller Dashboard - Coming Soon</h1>} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route path="/admin" element={<h1>Admin Dashboard - Coming Soon</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;