namespace WebAPI.DTOs.Reports;

public class SalesTrendDto
{
    public DateTime Date { get; set; }

    public int TotalOrders { get; set; }

    public decimal TotalSales { get; set; }
}