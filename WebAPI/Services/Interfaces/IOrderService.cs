using WebAPI.DTOs.Orders;

namespace WebAPI.Services.Interfaces;

public interface IOrderService
{
    Task<IEnumerable<OrderDto>> GetAllAsync();

    Task<OrderDto?> GetByIdAsync(int id);
    Task<OrderDto?> GetByOrderNumberAsync(string orderNumber);
    Task<OrderDto?> CreateAsync(CreateOrderDto dto);

    Task<bool> UpdateStatusAsync(int id, string status);

    Task<bool> CancelAsync(int id);
}