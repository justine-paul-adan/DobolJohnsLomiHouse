namespace WebAPI.DTOs.Reports;

public class PopularItemReportDto
{
    public int MenuItemId { get; set; }

    public string ItemName { get; set; } = string.Empty;

    public int TotalQuantitySold { get; set; }

    public decimal TotalSales { get; set; }
}