using System.ComponentModel.DataAnnotations;

namespace WebAPI.DTOs.Orders;

public class CreateOrderDto
{
    [Required]
    [MaxLength(150)]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    public string CustomerPhone { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? CustomerAddress { get; set; }

    [Range(0, 999999999)]
    public decimal DeliveryFee { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }

    [Required]
    [MinLength(1)]
    public List<CreateOrderItemDto> Items { get; set; } = new();
}