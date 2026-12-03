using System.ComponentModel.DataAnnotations;
using WebAPI.Models.Enums;

namespace WebAPI.DTOs.Payments;

public class CreatePaymentDto
{
    [Required]
    public int OrderId { get; set; }

    [Required]
    [EnumDataType(typeof(PaymentMethod))]
    public PaymentMethod Method { get; set; }

    [MaxLength(100)]
    public string? ReferenceNumber { get; set; }
}