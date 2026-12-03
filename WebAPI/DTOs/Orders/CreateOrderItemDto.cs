using System.ComponentModel.DataAnnotations;

namespace WebAPI.DTOs.Orders;

public class CreateOrderItemDto
{
    [Required]
    public int MenuItemId { get; set; }

    [Range(1, 100)]
    public int Quantity { get; set; }
}