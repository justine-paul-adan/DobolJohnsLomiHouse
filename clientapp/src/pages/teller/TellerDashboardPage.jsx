import { useAuth } from "../../context/AuthContext";
import PageHeader from "../../components/common/PageHeader";

function TellerDashboardPage() {
  const { user } = useAuth();

  return (
    <div className="page-container">
      <PageHeader
        title="Teller Dashboard"
        description="Manage customer orders and counter transactions."
      />

      <div className="card">
        <h2>Welcome, {user?.firstName || "Teller"}!</h2>
        <p>
          Welcome to the Dobol John's Lomi House Teller Portal.
        </p>
        <p>
          You can manage online orders, walk-in orders, order
          processing, and customer payments from this dashboard.
        </p>
      </div>
    </div>
  );
}

export default TellerDashboardPage;