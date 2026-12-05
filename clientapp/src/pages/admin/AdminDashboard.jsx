
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  ShoppingBag,
  PhilippinePeso,
  Users,
  Utensils,
  CalendarDays,
  Plus,
  ClipboardList,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';

import { apiGet } from '../../services/api';

const overviewCards = [
  {
    title: 'Total Orders',
    key: 'totalOrders',
    description: 'Orders received',
    icon: ShoppingBag,
    className: 'orders',
  },
  {
    title: 'Total Revenue',
    key: 'totalRevenue',
    description: 'Completed order revenue',
    icon: PhilippinePeso,
    className: 'revenue',
    isCurrency: true,
  },
  {
    title: 'New Customers',
    key: 'totalCustomers',
    description: 'Registered customers',
    icon: Users,
    className: 'customers',
  },
  {
    title: 'Popular Menu',
    description: 'Most ordered item',
    icon: Utensils,
    className: 'popular',
    isPopular: true,
  },
];

const salesPeriods = [
  { value: '7days', label: 'Last 7 Days' },
  { value: '30days', label: 'Last 30 Days' },
  { value: 'monthly', label: 'Monthly' },
];

function formatCurrency(amount) {
  return Number(amount || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatCompactCurrency(amount) {
  return `₱${Number(amount || 0).toLocaleString('en-PH', {
    notation: 'compact',
    maximumFractionDigits: 1,
  })}`;
}

function formatDate(date) {
  if (!date) return '—';

  return new Date(date).toLocaleString('en-PH', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function formatStatus(status) {
  if (status === null || status === undefined) {
    return 'Unknown';
  }

  const statusNames = {
    1: 'Pending',
    2: 'Confirmed',
    3: 'Preparing',
    4: 'Ready',
    5: 'Completed',
    6: 'Cancelled',
  };

  if (typeof status === 'number') {
    return statusNames[status] || 'Unknown';
  }

  return String(status);
}

function formatOrderType(type) {
  if (typeof type === 'number') {
    return (
      {
        1: 'Dine-in',
        2: 'Pickup',
        3: 'Delivery',
      }[type] || 'Unknown'
    );
  }

  return type;
}

function getStatusClass(status) {
  return formatStatus(status).toLowerCase();
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [popularMenu, setPopularMenu] = useState([]);

  const [sales, setSales] = useState([]);
  const [salesPeriod, setSalesPeriod] = useState('7days');

  const [isLoading, setIsLoading] = useState(true);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [isSalesLoading, setIsSalesLoading] = useState(true);
  const [isPopularLoading, setIsPopularLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState('');
  const [ordersError, setOrdersError] = useState('');
  const [salesError, setSalesError] = useState('');
  const [popularError, setPopularError] = useState('');

  async function loadDashboard() {
    try {
      setIsLoading(true);
      setErrorMessage('');

      const data = await apiGet('/api/Dashboard/summary');
      setDashboard(data);
    } catch (error) {
      setErrorMessage(
        error.message || 'Unable to load dashboard summary.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  async function loadRecentOrders() {
    try {
      setIsOrdersLoading(true);
      setOrdersError('');

      const data = await apiGet('/api/Orders');

      const sortedOrders = [...(data || [])].sort(
        (a, b) =>
          new Date(b.createdDate).getTime() -
          new Date(a.createdDate).getTime()
      );

      setOrders(sortedOrders.slice(0, 5));
    } catch (error) {
      setOrdersError(
        error.message || 'Unable to load recent orders.'
      );
    } finally {
      setIsOrdersLoading(false);
    }
  }

  async function loadSalesOverview(period) {
    try {
      setIsSalesLoading(true);
      setSalesError('');

      const data = await apiGet(
        `/api/Dashboard/sales-overview?period=${period}`
      );

      setSales(data || []);
    } catch (error) {
      setSales([]);
      setSalesError(
        error.message || 'Unable to load sales overview.'
      );
    } finally {
      setIsSalesLoading(false);
    }
  }

  async function loadPopularMenu() {
    try {
      setIsPopularLoading(true);
      setPopularError('');

      const data = await apiGet(
        '/api/Dashboard/popular-menu?limit=5'
      );

      setPopularMenu(data || []);
    } catch (error) {
      setPopularMenu([]);
      setPopularError(
        error.message || 'Unable to load popular menu.'
      );
    } finally {
      setIsPopularLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    loadRecentOrders();
    loadPopularMenu();
  }, []);

  useEffect(() => {
    loadSalesOverview(salesPeriod);
  }, [salesPeriod]);

  const totalPeriodRevenue = sales.reduce(
    (total, item) => total + Number(item.totalRevenue || 0),
    0
  );

  const totalPeriodOrders = sales.reduce(
    (total, item) => total + Number(item.totalOrders || 0),
    0
  );

  const maxRevenue = Math.max(
    ...sales.map((item) => Number(item.totalRevenue || 0)),
    0
  );

  const selectedPeriodLabel =
    salesPeriods.find((period) => period.value === salesPeriod)?.label;

  const mostPopularItem = popularMenu[0];

  return (
    <div className="admin-dashboard">
      {/* Page Heading */}
      <div className="admin-dashboard-heading">
        <div>
          <span className="admin-dashboard-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Dashboard Overview</h1>

          <p>
            Welcome to Dobol John's Lomi House Management System.
          </p>
        </div>

        <div className="admin-dashboard-date">
          <CalendarDays size={18} />
          <span>
            {new Date().toLocaleDateString('en-PH', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>

      {/* Overview Cards */}
      <section className="admin-overview-grid">
        {overviewCards.map((card) => {
          const Icon = card.icon;

          const value = card.key
            ? dashboard?.[card.key]
            : card.isPopular
              ? mostPopularItem?.itemName
              : '—';

          return (
            <article
              key={card.title}
              className={`admin-overview-card ${card.className}`}
            >
              <div className="admin-overview-card-top">
                <div className="admin-overview-icon">
                  <Icon size={23} />
                </div>

                <span className="admin-overview-label">
                  {card.title}
                </span>
              </div>

              <h2>
                {card.isPopular
                  ? isPopularLoading
                    ? '...'
                    : value || '—'
                  : isLoading
                    ? '...'
                    : card.isCurrency && dashboard
                      ? `₱${formatCurrency(value)}`
                      : value ?? '—'}
              </h2>

              <span className="admin-overview-description">
                {card.isPopular && mostPopularItem
                  ? `${mostPopularItem.totalQuantitySold} sold`
                  : card.description}
              </span>
            </article>
          );
        })}
      </section>

      {/* Dashboard Loading / Error */}
      {isLoading && (
        <div className="admin-dashboard-feedback">
          <LoaderCircle size={20} />
          Loading dashboard information...
        </div>
      )}

      {!isLoading && errorMessage && (
        <div className="admin-dashboard-error">
          <AlertCircle size={18} />
          <span>{errorMessage}</span>

          <button type="button" onClick={loadDashboard}>
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      {/* Main Dashboard Grid */}
      <div className="admin-dashboard-main-grid">
        {/* Sales Overview */}
        <section className="admin-dashboard-panel admin-sales-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Sales Overview</h2>
              <p>Monitor your restaurant's sales performance.</p>
            </div>

            <select
              className="admin-dashboard-filter"
              value={salesPeriod}
              onChange={(event) => setSalesPeriod(event.target.value)}
              aria-label="Sales overview period"
            >
              {salesPeriods.map((period) => (
                <option key={period.value} value={period.value}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-sales-summary">
            <div>
              <span>Total Revenue</span>
              <strong>
                {isSalesLoading
                  ? 'Loading...'
                  : `₱${formatCurrency(totalPeriodRevenue)}`}
              </strong>
            </div>

            <div>
              <span>Completed Orders</span>
              <strong>
                {isSalesLoading ? '...' : totalPeriodOrders}
              </strong>
            </div>

            <div className="admin-sales-period-label">
              <TrendingUp size={17} />
              {selectedPeriodLabel}
            </div>
          </div>

          {isSalesLoading ? (
            <div className="admin-sales-chart-placeholder">
              <div className="admin-chart-empty">
                <LoaderCircle size={30} />
                <strong>Loading sales data...</strong>
              </div>
            </div>
          ) : salesError ? (
            <div className="admin-sales-chart-placeholder">
              <div className="admin-chart-empty">
                <AlertCircle size={30} />
                <strong>{salesError}</strong>

                <button
                  type="button"
                  onClick={() => loadSalesOverview(salesPeriod)}
                >
                  <RefreshCw size={16} />
                  Retry
                </button>
              </div>
            </div>
          ) : sales.length === 0 || totalPeriodRevenue === 0 ? (
            <div className="admin-sales-chart-placeholder">
              <div className="admin-chart-empty">
                <PhilippinePeso size={32} />
                <strong>No completed sales yet</strong>
                <span>
                  Completed order revenue will appear here.
                </span>
              </div>
            </div>
          ) : (
            <div className="admin-sales-chart">
              <div className="admin-chart-y-axis">
                <span>{formatCompactCurrency(maxRevenue)}</span>
                <span>{formatCompactCurrency(maxRevenue * 0.75)}</span>
                <span>{formatCompactCurrency(maxRevenue * 0.5)}</span>
                <span>{formatCompactCurrency(maxRevenue * 0.25)}</span>
                <span>₱0</span>
              </div>

              <div className="admin-chart-content">
                <div className="admin-chart-grid-lines">
                  {[0, 1, 2, 3, 4].map((line) => (
                    <span key={line} />
                  ))}
                </div>

                <div className="admin-chart-bars">
                  {sales.map((item, index) => {
                    const revenue = Number(item.totalRevenue || 0);

                    const barHeight =
                      maxRevenue > 0
                        ? (revenue / maxRevenue) * 100
                        : 0;

                    return (
                      <div
                        className="admin-chart-bar-group"
                        key={`${item.period}-${index}`}
                        title={`${item.period}: ₱${formatCurrency(revenue)} | ${item.totalOrders} completed orders`}
                      >
                        <div className="admin-chart-bar-area">
                          <div
                            className={`admin-chart-bar ${
                              revenue > 0 ? 'has-sales' : 'no-sales'
                            }`}
                            style={{
                              height: `${barHeight}%`,
                            }}
                          />
                        </div>

                        <span className="admin-chart-label">
                          {item.period}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Popular Menu */}
        <section className="admin-dashboard-panel admin-popular-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Popular Menu</h2>
              <p>Your best-selling menu items.</p>
            </div>
          </div>

          {isPopularLoading ? (
            <div className="admin-empty-state">
              <LoaderCircle size={30} />
              <strong>Loading popular menu...</strong>
            </div>
          ) : popularError ? (
            <div className="admin-empty-state">
              <AlertCircle size={30} />
              <strong>{popularError}</strong>

              <button
                type="button"
                onClick={loadPopularMenu}
              >
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          ) : popularMenu.length === 0 ? (
            <div className="admin-empty-state">
              <Utensils size={32} />
              <strong>No completed sales yet</strong>
              <span>
                Popular items will appear here once menu items have completed orders.
              </span>
            </div>
          ) : (
            <div className="admin-popular-list">
              {popularMenu.map((item, index) => (
                <div
                  className="admin-popular-item"
                  key={item.menuItemId}
                >
                  <div className="admin-popular-item-image">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.itemName}
                      />
                    ) : (
                      <Utensils size={22} />
                    )}
                  </div>

                  <div className="admin-popular-item-info">
                    <strong>{item.itemName}</strong>
                    <span>
                      ₱{formatCurrency(item.price)}
                    </span>
                  </div>

                  <div className="admin-popular-item-sales">
                    <strong>{item.totalQuantitySold}</strong>
                    <span>sold</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Orders */}
      <section className="admin-dashboard-panel admin-recent-orders">
        <div className="admin-panel-heading">
          <div>
            <h2>Recent Orders</h2>
            <p>Keep track of your latest customer orders.</p>
          </div>

          <button
            type="button"
            className="admin-view-all-button"
            onClick={() => navigate('/admin/orders')}
          >
            <ClipboardList size={17} />
            View All Orders
          </button>
        </div>

        {isOrdersLoading ? (
          <div className="admin-orders-empty">
            <LoaderCircle size={30} />
            <strong>Loading recent orders...</strong>
          </div>
        ) : ordersError ? (
          <div className="admin-orders-empty">
            <AlertCircle size={30} />
            <strong>{ordersError}</strong>

            <button type="button" onClick={loadRecentOrders}>
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="admin-orders-empty">
            <ShoppingBag size={34} />
            <strong>No recent orders to display</strong>
            <span>
              New customer orders will appear here.
            </span>
          </div>
        ) : (
          <div className="admin-recent-orders-list">
            {orders.map((order) => (
              <div
                className="admin-recent-order-row"
                key={order.orderId}
              >
                <div className="admin-order-info">
                  <strong>{order.orderNumber}</strong>
                  <span>{order.customerName}</span>
                </div>

                <div className="admin-order-date">
                  <span>{formatDate(order.createdDate)}</span>
                  <small>{formatOrderType(order.orderType)}</small>
                </div>

                <div className="admin-order-total">
                  <strong>
                    ₱{formatCurrency(order.totalAmount)}
                  </strong>
                </div>

                <span
                  className={`admin-order-status ${getStatusClass(order.status)}`}
                >
                  {formatStatus(order.status)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section className="admin-quick-actions">
        <div>
          <h2>Quick Actions</h2>
          <p>Common administrative tasks.</p>
        </div>

        <div className="admin-quick-actions-list">
          <button
            type="button"
            onClick={() => navigate('/admin/menu')}
          >
            <Plus size={18} />
            Add Menu Item
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/orders')}
          >
            <ClipboardList size={18} />
            Manage Orders
          </button>

          <button
            type="button"
            onClick={() => navigate('/admin/users')}
          >
            <Users size={18} />
            Manage Users
          </button>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
