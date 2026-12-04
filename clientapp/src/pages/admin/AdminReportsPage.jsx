import { useState } from "react";
import PageHeader from "../../components/common/PageHeader";
import {
  getSalesReport,
  getOrderReport,
  getPopularItems,
  getSalesTrend,
} from "../../services/reportService";

function AdminReportsPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  function formatCurrency(value) {
    return `₱${Number(value || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  async function handleGenerateReport() {
    if (!startDate || !endDate) {
      setErrorMessage("Please select both start and end dates.");
      setSuccessMessage("");
      return;
    }

    if (startDate > endDate) {
      setErrorMessage("Start date cannot be later than end date.");
      setSuccessMessage("");
      return;
    }

    try {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const [sales, orders, popularItems, salesTrend] = await Promise.all([
        getSalesReport(startDate, endDate),
        getOrderReport(startDate, endDate),
        getPopularItems(startDate, endDate),
        getSalesTrend(startDate, endDate),
      ]);

      setReports({
        sales,
        orders,
        popularItems,
        salesTrend,
      });

      setSuccessMessage("Reports generated successfully.");
    } catch (error) {
      setReports(null);
      setErrorMessage(error.message || "Unable to generate reports.");
    } finally {
      setLoading(false);
    }
  }

  function downloadCSV(filename, rows) {
    const csvContent = rows
      .map((row) =>
        row
          .map((value) => {
            const escaped = String(value ?? "").replace(/"/g, '""');
            return `"${escaped}"`;
          })
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="page-container">
      <PageHeader
        title="Reports"
        description="View sales performance, order statistics, and popular menu items."
      />

      {/* Date Filters */}
      <div className="card">
        <h3>Report Date Range</h3>

        <div className="report-date-filters">
          <div>
            <label htmlFor="startDate">Start Date</label>
            <input
              id="startDate"
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="endDate">End Date</label>
            <input
              id="endDate"
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={handleGenerateReport}
          disabled={loading}
          style={{ marginTop: "20px" }}
        >
          {loading ? "Generating..." : "Generate Reports"}
        </button>
      </div>

      {/* Feedback */}
      {errorMessage && (
        <div className="error-message" style={{ marginTop: "20px" }}>
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="success-message" style={{ marginTop: "20px" }}>
          {successMessage}
        </div>
      )}

      {/* Report Results */}
      {reports && (
        <>
          {/* Sales Summary */}
          <section className="report-section">
            <h2>Sales Summary</h2>

            <div className="report-summary-grid">
              <div className="card report-stat-card">
                <span>Total Completed Orders</span>
                <h3>{reports.sales.totalOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Total Sales</span>
                <h3>{formatCurrency(reports.sales.totalSales)}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Delivery Fees</span>
                <h3>{formatCurrency(reports.sales.totalDeliveryFees)}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Total Revenue</span>
                <h3>{formatCurrency(reports.sales.totalRevenue)}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Average Order Value</span>
                <h3>{formatCurrency(reports.sales.averageOrderValue)}</h3>
              </div>
            </div>
          </section>

          {/* Order Statistics */}
          <section className="report-section">
            <h2>Order Statistics</h2>

            <div className="report-summary-grid">
              <div className="card report-stat-card">
                <span>Total Orders</span>
                <h3>{reports.orders.totalOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Pending</span>
                <h3>{reports.orders.pendingOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Confirmed</span>
                <h3>{reports.orders.confirmedOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Preparing</span>
                <h3>{reports.orders.preparingOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Ready</span>
                <h3>{reports.orders.readyOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Completed</span>
                <h3>{reports.orders.completedOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Cancelled</span>
                <h3>{reports.orders.cancelledOrders}</h3>
              </div>
            </div>

            <h2>Orders by Type</h2>

            <div className="report-summary-grid">
              <div className="card report-stat-card">
                <span>Dine-in</span>
                <h3>{reports.orders.dineInOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Pickup</span>
                <h3>{reports.orders.pickupOrders}</h3>
              </div>

              <div className="card report-stat-card">
                <span>Delivery</span>
                <h3>{reports.orders.deliveryOrders}</h3>
              </div>
            </div>
          </section>

          {/* Popular Menu Items */}
          <section className="report-section">
            <h2>Top 10 Popular Menu Items</h2>

            {reports.popularItems.length === 0 ? (
              <p className="page-description">
                No completed item sales found for this period.
              </p>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Menu Item</th>
                      <th>Quantity Sold</th>
                      <th>Total Sales</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reports.popularItems.map((item, index) => (
                      <tr key={item.menuItemId}>
                        <td>{index + 1}</td>
                        <td>{item.itemName}</td>
                        <td>{item.totalQuantitySold}</td>
                        <td>{formatCurrency(item.totalSales)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* CSV Export */}
          <section className="report-section">
            <h2>Export Reports</h2>

            <div className="report-summary-grid">
              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  downloadCSV("Sales-Summary.csv", [
                    ["Metric", "Value"],
                    ["Start Date", startDate],
                    ["End Date", endDate],
                    ["Total Completed Orders", reports.sales.totalOrders],
                    ["Total Sales", reports.sales.totalSales],
                    ["Delivery Fees", reports.sales.totalDeliveryFees],
                    ["Total Revenue", reports.sales.totalRevenue],
                    ["Average Order Value", reports.sales.averageOrderValue],
                  ])
                }
              >
                Export Sales Summary
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  downloadCSV("Order-Statistics.csv", [
                    ["Metric", "Count"],
                    ["Total Orders", reports.orders.totalOrders],
                    ["Pending", reports.orders.pendingOrders],
                    ["Confirmed", reports.orders.confirmedOrders],
                    ["Preparing", reports.orders.preparingOrders],
                    ["Ready", reports.orders.readyOrders],
                    ["Completed", reports.orders.completedOrders],
                    ["Cancelled", reports.orders.cancelledOrders],
                    ["Dine-in", reports.orders.dineInOrders],
                    ["Pickup", reports.orders.pickupOrders],
                    ["Delivery", reports.orders.deliveryOrders],
                  ])
                }
              >
                Export Order Statistics
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  downloadCSV("Popular-Menu-Items.csv", [
                    ["Rank", "Menu Item", "Quantity Sold", "Total Sales"],
                    ...reports.popularItems.map((item, index) => [
                      index + 1,
                      item.itemName,
                      item.totalQuantitySold,
                      item.totalSales,
                    ]),
                  ])
                }
              >
                Export Popular Items
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() =>
                  downloadCSV("Daily-Sales-Trend.csv", [
                    ["Date", "Completed Orders", "Total Sales"],
                    ...reports.salesTrend.map((item) => [
                      item.date,
                      item.totalOrders,
                      item.totalSales,
                    ]),
                  ])
                }
              >
                Export Daily Sales Trend
              </button>
            </div>
          </section>

          {/* Daily Sales Trend */}
          <section className="report-section">
            <h2>Daily Sales Trend</h2>

            {reports.salesTrend.length === 0 ? (
              <p className="page-description">
                No completed sales found for this period.
              </p>
            ) : (
              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Completed Orders</th>
                      <th>Total Sales</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reports.salesTrend.map((item) => (
                      <tr key={item.date}>
                        <td>
                          {new Date(item.date).toLocaleDateString("en-PH", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            timeZone: "UTC",
                          })}
                        </td>
                        <td>{item.totalOrders}</td>
                        <td>{formatCurrency(item.totalSales)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default AdminReportsPage;
