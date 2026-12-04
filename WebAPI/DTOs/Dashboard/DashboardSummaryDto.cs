namespace WebAPI.DTOs.Dashboard;

public class DashboardSummaryDto
{
    public int TotalOrders { get; set; }

    public decimal TotalRevenue { get; set; }

    public int TotalCustomers { get; set; }

    public int PendingOrders { get; set; }

    public int ConfirmedOrders { get; set; }

    public int PreparingOrders { get; set; }

    public int ReadyOrders { get; set; }

    public int CompletedOrders { get; set; }

    public int CancelledOrders { get; set; }
}