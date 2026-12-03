namespace WebAPI.DTOs.Orders;

public class OrderItemDto
{
    public int OrderItemId { get; set; }

    public int MenuItemId { get; set; }

    public string ItemName { get; set; } = string.Empty;

    public int Quantity { get; set; }

    public decimal UnitPrice { get; set; }

    public decimal Subtotal { get; set; }
}