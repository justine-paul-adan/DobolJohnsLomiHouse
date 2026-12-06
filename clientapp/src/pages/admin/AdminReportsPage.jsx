import { useEffect, useState } from "react";
import {
  BarChart3,
  Banknote,
  ShoppingBag,
  Truck,
  CalendarDays,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  TrendingUp,
  Utensils,
  ClipboardList,
  Download,
} from "lucide-react";

import { apiGet } from "../../services/api";

function AdminReportsPage() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 6);
    return date.toISOString().split("T")[0];
  });

  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const [salesReport, setSalesReport] = useState(null);
  const [orderReport, setOrderReport] = useState(null);
  const [popularItems, setPopularItems] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =========================================
  // FORMAT HELPERS
  // =========================================

  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(Number(amount || 0));
  }

  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // =========================================
  // LOAD REPORTS
  // =========================================

  async function loadReports() {
    if (!startDate || !endDate) {
      setError("Please select both start and end dates.");
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError("Start date cannot be later than end date.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams({
        startDate: `${startDate}T00:00:00`,
        endDate: `${endDate}T23:59:59`,
      }).toString();

      const [salesResponse, ordersResponse, popularResponse, trendResponse] =
        await Promise.all([
          apiGet(`/api/Reports/sales?${query}`),
          apiGet(`/api/Reports/orders?${query}`),
          apiGet(`/api/Reports/popular-items?${query}`),
          apiGet(`/api/Reports/sales-trend?${query}`),
        ]);

      setSalesReport(salesResponse);
      setOrderReport(ordersResponse);
      setPopularItems(Array.isArray(popularResponse) ? popularResponse : []);
      setSalesTrend(Array.isArray(trendResponse) ? trendResponse : []);
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  // =========================================
  // EXPORT REPORT TO CSV
  // =========================================

  function exportReports() {
    if (!salesReport || !orderReport) {
      setError("Please generate the report before exporting.");
      return;
    }

    const rows = [];

    // REPORT TITLE
    rows.push(["DOBOL JOHN'S LOMI HOUSE"]);
    rows.push(["REPORTS AND ANALYTICS"]);
    rows.push(["Report Period", `${startDate} to ${endDate}`]);
    rows.push([]);

    // SALES OVERVIEW
    rows.push(["SALES OVERVIEW"]);
    rows.push(["Metric", "Value"]);
    rows.push(["Total Orders", salesReport.totalOrders ?? 0]);
    rows.push(["Total Revenue", salesReport.totalRevenue ?? 0]);
    rows.push(["Total Sales", salesReport.totalSales ?? 0]);
    rows.push(["Total Delivery Fees", salesReport.totalDeliveryFees ?? 0]);
    rows.push(["Average Order Value", salesReport.averageOrderValue ?? 0]);
    rows.push([]);

    // SALES TREND
    rows.push(["SALES TREND"]);
    rows.push(["Date", "Total Orders", "Total Sales"]);

    salesTrend.slice(0, 5).forEach((item) => {
      rows.push([
        formatDate(item.date),
        item.totalOrders ?? 0,
        item.totalSales ?? 0,
      ]);
    });

    rows.push([]);

    // ORDER SUMMARY
    rows.push(["ORDER SUMMARY"]);
    rows.push(["Order Status", "Count"]);
    rows.push(["Total Orders", orderReport.totalOrders ?? 0]);
    rows.push(["Pending", orderReport.pendingOrders ?? 0]);
    rows.push(["Confirmed", orderReport.confirmedOrders ?? 0]);
    rows.push(["Preparing", orderReport.preparingOrders ?? 0]);
    rows.push(["Ready", orderReport.readyOrders ?? 0]);
    rows.push(["Completed", orderReport.completedOrders ?? 0]);
    rows.push(["Cancelled", orderReport.cancelledOrders ?? 0]);
    rows.push([]);

    // ORDER TYPE BREAKDOWN
    rows.push(["ORDER TYPE BREAKDOWN"]);
    rows.push(["Order Type", "Count"]);
    rows.push(["Dine-In", orderReport.dineInOrders ?? 0]);
    rows.push(["Pickup", orderReport.pickupOrders ?? 0]);
    rows.push(["Delivery", orderReport.deliveryOrders ?? 0]);
    rows.push([]);

    // POPULAR MENU ITEMS
    rows.push(["POPULAR MENU ITEMS"]);
    rows.push(["Rank", "Menu Item", "Quantity Sold", "Total Sales"]);

    popularItems.forEach((item, index) => {
      rows.push([
        index + 1,
        item.itemName ?? "",
        item.totalQuantitySold ?? 0,
        item.totalSales ?? 0,
      ]);
    });

    // CSV ESCAPING
    const csvContent = rows
      .map((row) =>
        row
          .map((value) => {
            const safeValue = String(value ?? "").replace(/"/g, '""');
            return `"${safeValue}"`;
          })
          .join(","),
      )
      .join("\r\n");

    // UTF-8 BOM HELPS EXCEL DISPLAY THE FILE CORRECTLY
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `DobolJohns_Report_${startDate}_to_${endDate}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  // =========================================
  // RENDER
  // =========================================

  return (
    <div className="admin-menu-page admin-reports-page">
      {/* PAGE HEADING */}
      <div className="admin-menu-page-header">
        <div>
          <h1 className="admin-menu-page-title">
            <BarChart3 size={27} />
            Reports & Analytics
          </h1>

          <p className="admin-menu-page-subtitle">
            Monitor sales, orders, and popular menu items.
          </p>
        </div>
      </div>

      {/* DATE FILTER */}
      <div className="admin-reports-filter">
        <div className="admin-reports-date-field">
          <label htmlFor="report-start-date">Start Date</label>

          <div>
            <CalendarDays size={16} />

            <input
              id="report-start-date"
              type="date"
              value={startDate}
              max={endDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>
        </div>

        <div className="admin-reports-date-field">
          <label htmlFor="report-end-date">End Date</label>

          <div>
            <CalendarDays size={16} />

            <input
              id="report-end-date"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="admin-reports-generate-button"
          onClick={loadReports}
          disabled={loading}
        >
          {loading ? (
            <LoaderCircle size={16} className="admin-reports-spinner" />
          ) : (
            <RefreshCw size={16} />
          )}

          {loading ? "Generating..." : "Generate Report"}
        </button>

        <button
          type="button"
          className="admin-reports-export-button"
          onClick={exportReports}
          disabled={
            loading ||
            !salesReport ||
            !orderReport ||
            salesReport.startDate?.slice(0, 10) !== startDate ||
            salesReport.endDate?.slice(0, 10) !== endDate
          }
        >
          <Download size={16} />
          Export Report
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="admin-menu-alert error">
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {/* SELECTED PERIOD */}
      <div className="admin-reports-period">
        <CalendarDays size={15} />

        <span>
          Report Period: {formatDate(startDate)} - {formatDate(endDate)}
        </span>
      </div>

      {/* SALES SUMMARY */}
      <section className="admin-reports-section">
        <div className="admin-reports-section-heading">
          <h2>
            <Banknote size={19} />
            Sales Overview
          </h2>
        </div>

        <div className="admin-reports-summary">
          <div className="admin-reports-summary-card">
            <div className="admin-reports-summary-icon orders">
              <ShoppingBag size={21} />
            </div>
            <div>
              <span>Total Orders</span>
              <strong>{salesReport?.totalOrders ?? 0}</strong>
            </div>
          </div>

          <div className="admin-reports-summary-card">
            <div className="admin-reports-summary-icon revenue">
              <Banknote size={21} />
            </div>
            <div>
              <span>Total Revenue</span>
              <strong>{formatCurrency(salesReport?.totalRevenue)}</strong>
            </div>
          </div>

          <div className="admin-reports-summary-card">
            <div className="admin-reports-summary-icon sales">
              <TrendingUp size={21} />
            </div>
            <div>
              <span>Total Sales</span>
              <strong>{formatCurrency(salesReport?.totalSales)}</strong>
            </div>
          </div>

          <div className="admin-reports-summary-card">
            <div className="admin-reports-summary-icon delivery">
              <Truck size={21} />
            </div>
            <div>
              <span>Delivery Fees</span>
              <strong>{formatCurrency(salesReport?.totalDeliveryFees)}</strong>
            </div>
          </div>

          <div className="admin-reports-summary-card">
            <div className="admin-reports-summary-icon average">
              <BarChart3 size={21} />
            </div>
            <div>
              <span>Average Order Value</span>
              <strong>{formatCurrency(salesReport?.averageOrderValue)}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* SALES TREND */}
      <section className="admin-reports-section">
        <div className="admin-reports-section-heading">
          <h2>
            <TrendingUp size={19} />
            Sales Trend
          </h2>
        </div>

        <div className="admin-reports-panel">
          {loading ? (
            <div className="admin-reports-empty">
              <LoaderCircle size={28} className="admin-reports-spinner" />
              <p>Loading sales trend...</p>
            </div>
          ) : salesTrend.length === 0 ? (
            <div className="admin-reports-empty">
              <BarChart3 size={32} />
              <p>No sales trend data for this period.</p>
            </div>
          ) : (
            <div className="admin-reports-trend-list">
              {salesTrend.slice(0, 5).map((item, index) => (
                <div
                  className="admin-reports-trend-row"
                  key={`${item.date}-${index}`}
                >
                  <strong>{formatDate(item.date)}</strong>
                  <span>{item.totalOrders} orders</span>
                  <b>{formatCurrency(item.totalSales)}</b>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ORDER SUMMARY */}
      <section className="admin-reports-section">
        <div className="admin-reports-section-heading">
          <h2>
            <ClipboardList size={19} />
            Order Summary
          </h2>
        </div>

        <div className="admin-reports-panel">
          <div className="admin-reports-order-grid">
            <div>
              <span>Total Orders</span>
              <strong>{orderReport?.totalOrders ?? 0}</strong>
            </div>
            <div>
              <span>Pending</span>
              <strong>{orderReport?.pendingOrders ?? 0}</strong>
            </div>
            <div>
              <span>Confirmed</span>
              <strong>{orderReport?.confirmedOrders ?? 0}</strong>
            </div>
            <div>
              <span>Preparing</span>
              <strong>{orderReport?.preparingOrders ?? 0}</strong>
            </div>
            <div>
              <span>Ready</span>
              <strong>{orderReport?.readyOrders ?? 0}</strong>
            </div>
            <div>
              <span>Completed</span>
              <strong>{orderReport?.completedOrders ?? 0}</strong>
            </div>
            <div>
              <span>Cancelled</span>
              <strong>{orderReport?.cancelledOrders ?? 0}</strong>
            </div>
          </div>

          <div className="admin-reports-divider" />

          <h3>Order Type Breakdown</h3>

          <div className="admin-reports-order-types">
            <div>
              <span>Dine-In</span>
              <strong>{orderReport?.dineInOrders ?? 0}</strong>
            </div>
            <div>
              <span>Pickup</span>
              <strong>{orderReport?.pickupOrders ?? 0}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <strong>{orderReport?.deliveryOrders ?? 0}</strong>
            </div>
          </div>
        </div>
      </section>

      {/* POPULAR MENU ITEMS */}
      <section className="admin-reports-section">
        <div className="admin-reports-section-heading">
          <h2>
            <Utensils size={19} />
            Popular Menu Items
          </h2>
        </div>

        <div className="admin-reports-panel">
          {loading ? (
            <div className="admin-reports-empty">
              <LoaderCircle size={28} className="admin-reports-spinner" />
              <p>Loading popular items...</p>
            </div>
          ) : popularItems.length === 0 ? (
            <div className="admin-reports-empty">
              <Utensils size={32} />
              <p>No popular menu items for this period.</p>
            </div>
          ) : (
            <div className="admin-reports-popular-list">
              {popularItems.map((item, index) => (
                <div
                  className="admin-reports-popular-row"
                  key={item.menuItemId}
                >
                  <span className="admin-reports-rank">{index + 1}</span>

                  <div className="admin-reports-popular-info">
                    <strong>{item.itemName}</strong>
                    <span>{item.totalQuantitySold} items sold</span>
                  </div>

                  <strong className="admin-reports-popular-sales">
                    {formatCurrency(item.totalSales)}
                  </strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminReportsPage;
