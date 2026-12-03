using System.ComponentModel.DataAnnotations;
using WebAPI.Models.Enums;

namespace WebAPI.DTOs.Payments;

public class UpdatePaymentStatusDto
{
    [Required]
    [EnumDataType(typeof(PaymentStatus))]
    public PaymentStatus Status { get; set; }
}