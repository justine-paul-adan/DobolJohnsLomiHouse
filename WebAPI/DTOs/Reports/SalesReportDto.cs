namespace WebAPI.DTOs.Reports;

public class SalesReportDto
{
    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public int TotalOrders { get; set; }

    public decimal TotalSales { get; set; }

    public decimal TotalDeliveryFees { get; set; }

    public decimal TotalRevenue { get; set; }

    public decimal AverageOrderValue { get; set; }
}