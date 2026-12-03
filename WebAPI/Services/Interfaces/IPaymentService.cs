using WebAPI.DTOs.Payments;

namespace WebAPI.Services.Interfaces;

public interface IPaymentService
{
    Task<IEnumerable<PaymentDto>> GetAllAsync();

    Task<PaymentDto?> GetByIdAsync(int id);

    Task<PaymentDto?> GetByOrderIdAsync(int orderId);

    Task<PaymentDto?> CreateAsync(CreatePaymentDto dto);

    Task<bool> UpdateStatusAsync(
        int id,
        UpdatePaymentStatusDto dto);
}