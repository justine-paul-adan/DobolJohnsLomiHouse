using WebAPI.DTOs.Orders;

namespace WebAPI.Services.Interfaces;

public interface IOrderService
{
    Task<IEnumerable<OrderDto>> GetAllAsync();

    Task<OrderDto?> GetByIdAsync(int id, string? userId = null);
    Task<OrderDto?> GetByOrderNumberAsync(string orderNumber, string? userId = null);
    Task<OrderDto?> CreateAsync(CreateOrderDto dto, string? userId);
    Task<bool> UpdateStatusAsync(int id, string status);
    Task<bool> CancelAsync(int id, string? userId = null);
    Task<IEnumerable<OrderDto>> GetMyOrdersAsync(string userId);
}