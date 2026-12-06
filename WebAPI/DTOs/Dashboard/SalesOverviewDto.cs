
namespace WebAPI.DTOs.Dashboard;

public class SalesOverviewDto
{
    public string Period { get; set; } = string.Empty;

    public decimal TotalRevenue { get; set; }

    public int TotalOrders { get; set; }
}
