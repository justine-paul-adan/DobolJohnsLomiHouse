
using System.ComponentModel.DataAnnotations;
using WebAPI.Models.Enums;

namespace WebAPI.DTOs.Orders;

public class CreateOrderDto
{
    [Required]
    [StringLength(150, MinimumLength = 2)]
    [RegularExpression(
        @".*\S.*",
        ErrorMessage = "Customer name cannot contain only whitespace.")]
    public string CustomerName { get; set; } = string.Empty;

    [Required]
    [RegularExpression(
        @"^(09\d{9}|639\d{9}|\+639\d{9})$",
        ErrorMessage = "Please provide a valid Philippine mobile number.")]
    public string CustomerPhone { get; set; } = string.Empty;

    [MaxLength(500)]
    public string? CustomerAddress { get; set; }

    [Required]
    [EnumDataType(typeof(OrderType))]
    public OrderType OrderType { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }

    [Required]
    [MinLength(1)]
    public List<CreateOrderItemDto> Items { get; set; } = new();
}
