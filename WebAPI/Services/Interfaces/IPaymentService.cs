using WebAPI.DTOs.Payments;

namespace WebAPI.Services.Interfaces;

public interface IPaymentService
{
    Task<IEnumerable<PaymentDto>> GetAllAsync();

    Task<PaymentDto?> GetByIdAsync(int id, string? userId = null);
    Task<PaymentDto?> GetByOrderIdAsync(
        int orderId,
        string? userId = null);
    Task<PaymentDto?> CreateAsync(
        CreatePaymentDto dto,
        string? userId = null);
    Task<bool> UpdateStatusAsync(
        int id,
        UpdatePaymentStatusDto dto);
}