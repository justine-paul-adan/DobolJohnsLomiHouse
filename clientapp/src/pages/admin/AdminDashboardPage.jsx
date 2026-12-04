import { useEffect, useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import { apiGet } from "../../services/api";

function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const data = await apiGet("/api/Dashboard/summary");
        setDashboard(data);
      } catch (error) {
        setErrorMessage(error.message || "Unable to load dashboard summary.");
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="page-container">
      <PageHeader
        title="Admin Dashboard"
        description="Monitor your restaurant's orders, revenue, and customers."
      />

      {isLoading && <p>Loading dashboard...</p>}

      {errorMessage && <div className="error-message">{errorMessage}</div>}

      {dashboard && (
        <>
          <div className="dashboard-stats">
            <div className="card dashboard-stat-card">
              <span>Total Orders</span>
              <h2>{dashboard.totalOrders}</h2>
            </div>

            <div className="card dashboard-stat-card">
              <span>Total Revenue</span>
              <h2>
                ₱
                {Number(dashboard.totalRevenue).toLocaleString("en-PH", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </h2>
            </div>

            <div className="card dashboard-stat-card">
              <span>Total Customers</span>
              <h2>{dashboard.totalCustomers}</h2>
            </div>
          </div>

          <h2 className="dashboard-section-title">Order Status Overview</h2>

          <div className="dashboard-stats">
            <div className="card dashboard-status-card">
              <span>Pending</span>
              <h2>{dashboard.pendingOrders}</h2>
            </div>

            <div className="card dashboard-status-card">
              <span>Confirmed</span>
              <h2>{dashboard.confirmedOrders}</h2>
            </div>

            <div className="card dashboard-status-card">
              <span>Preparing</span>
              <h2>{dashboard.preparingOrders}</h2>
            </div>

            <div className="card dashboard-status-card">
              <span>Ready</span>
              <h2>{dashboard.readyOrders}</h2>
            </div>

            <div className="card dashboard-status-card">
              <span>Completed</span>
              <h2>{dashboard.completedOrders}</h2>
            </div>

            <div className="card dashboard-status-card">
              <span>Cancelled</span>
              <h2>{dashboard.cancelledOrders}</h2>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default AdminDashboardPage;
