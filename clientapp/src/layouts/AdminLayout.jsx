
import { Outlet } from 'react-router-dom';

import AdminSidebar from '../pages/admin/AdminSidebar.jsx';
import AdminHeader from '../pages/admin/AdminHeader.jsx';

function AdminLayout() {
  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminHeader />

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
