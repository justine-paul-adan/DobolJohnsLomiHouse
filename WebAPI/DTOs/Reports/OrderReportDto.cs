namespace WebAPI.DTOs.Reports;

public class OrderReportDto
{
    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public int TotalOrders { get; set; }

    public int PendingOrders { get; set; }

    public int ConfirmedOrders { get; set; }

    public int PreparingOrders { get; set; }

    public int ReadyOrders { get; set; }

    public int CompletedOrders { get; set; }

    public int CancelledOrders { get; set; }

    public int DineInOrders { get; set; }

    public int PickupOrders { get; set; }

    public int DeliveryOrders { get; set; }
}