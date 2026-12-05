import { apiGet } from "./api";

export async function getSalesReport(startDate, endDate) {
  return await apiGet(
    `/api/Reports/sales?startDate=${startDate}&endDate=${endDate}`
  );
}

export async function getOrderReport(startDate, endDate) {
  return await apiGet(
    `/api/Reports/orders?startDate=${startDate}&endDate=${endDate}`
  );
}

export async function getPopularItems(startDate, endDate) {
  return await apiGet(
    `/api/Reports/popular-items?startDate=${startDate}&endDate=${endDate}`
  );
}

export async function getSalesTrend(startDate, endDate) {
  return await apiGet(
    `/api/Reports/sales-trend?startDate=${startDate}&endDate=${endDate}`
  );
}