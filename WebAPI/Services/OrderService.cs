using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Orders;
using WebAPI.Models;
using WebAPI.Models.Enums;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class OrderService : IOrderService
{
    private readonly AppDbContext _context;

    public OrderService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<OrderDto>> GetAllAsync()
    {
        return await _context.Orders
            .AsNoTracking()
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.MenuItem)
            .Select(o => MapToDto(o))
            .ToListAsync();
    }

    public async Task<IEnumerable<OrderDto>> GetMyOrdersAsync(string userId)
    {
        return await _context.Orders
            .AsNoTracking()
            .Where(o => o.UserId == userId)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.MenuItem)
            .Select(o => MapToDto(o))
            .ToListAsync();
    }

    public async Task<OrderDto?> GetByIdAsync(int id, string? userId = null)
    {
        var query = _context.Orders
            .AsNoTracking()
            .Where(o => o.OrderId == id);

        if (userId is not null)
        {
            query = query.Where(o => o.UserId == userId);
        }

        var order = await query
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.MenuItem)
            .FirstOrDefaultAsync();

        return order is null ? null : MapToDto(order);
    }

    public async Task<OrderDto?> GetByOrderNumberAsync(
    string orderNumber,
    string? userId = null)
    {
        var query = _context.Orders
            .AsNoTracking()
            .Where(o => o.OrderNumber == orderNumber);

        if (userId is not null)
        {
            query = query.Where(o => o.UserId == userId);
        }

        var order = await query
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.MenuItem)
            .Include(o => o.Payment)
            .FirstOrDefaultAsync();

        return order is null ? null : MapToDto(order);
    }


    public async Task<OrderDto?> CreateAsync(CreateOrderDto dto, string? userId)
    {
        if (dto.Items.Count == 0)
        {
            return null;
        }

        // Combine duplicate menu items and sum their quantities.
        var groupedItems = dto.Items
            .GroupBy(i => i.MenuItemId)
            .Select(group => new
            {
                MenuItemId = group.Key,
                Quantity = group.Sum(i => i.Quantity)
            })
            .ToList();

        // Validate the combined quantities.
        if (groupedItems.Any(i => i.Quantity > 100))
        {
            return null;
        }

        var menuItemIds = groupedItems
            .Select(i => i.MenuItemId)
            .ToList();

        var menuItems = await _context.MenuItems
            .Where(m => menuItemIds.Contains(m.MenuItemId))
            .ToDictionaryAsync(m => m.MenuItemId);

        if (menuItems.Count != menuItemIds.Count)
        {
            return null;
        }

        foreach (var item in groupedItems)
        {
            if (!menuItems[item.MenuItemId].IsAvailable)
            {
                return null;
            }
        }

        var order = new Order
        {
            OrderNumber = GenerateOrderNumber(),
            UserId = userId,
            CustomerName = dto.CustomerName.Trim(),
            CustomerPhone = dto.CustomerPhone.Trim(),
            CustomerAddress = dto.CustomerAddress?.Trim(),
            OrderType = dto.OrderType,
            DeliveryFee = dto.OrderType == OrderType.Delivery ? 60m : 0m,
            Notes = dto.Notes?.Trim(),
            Status = OrderStatus.Pending
        };

        foreach (var item in groupedItems)
        {
            var menuItem = menuItems[item.MenuItemId];

            var subtotal = menuItem.Price * item.Quantity;

            order.OrderItems.Add(new OrderItem
            {
                MenuItemId = menuItem.MenuItemId,
                Quantity = item.Quantity,
                UnitPrice = menuItem.Price,
                Subtotal = subtotal
            });

            order.Subtotal += subtotal;
        }

        order.TotalAmount = order.Subtotal + order.DeliveryFee;

        _context.Orders.Add(order);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(order.OrderId);
    }


    public async Task<bool> UpdateStatusAsync(int id, string status)
    {
        var order = await _context.Orders
            .FirstOrDefaultAsync(o => o.OrderId == id);

        if (order is null)
        {
            return false;
        }

        if (!Enum.TryParse<OrderStatus>(
                status,
                true,
                out var parsedStatus) ||
            !Enum.IsDefined(parsedStatus))
        {
            return false;
        }

        // Allow the current status without updating the database.
        if (order.Status == parsedStatus)
        {
            return true;
        }

        var isValidTransition = order.Status switch
        {
            OrderStatus.Pending =>
                parsedStatus == OrderStatus.Confirmed ||
                parsedStatus == OrderStatus.Cancelled,

            OrderStatus.Confirmed =>
                parsedStatus == OrderStatus.Preparing ||
                parsedStatus == OrderStatus.Cancelled,

            OrderStatus.Preparing =>
                parsedStatus == OrderStatus.Ready ||
                parsedStatus == OrderStatus.Cancelled,

            OrderStatus.Ready =>
                parsedStatus == OrderStatus.Completed ||
                parsedStatus == OrderStatus.Cancelled,

            OrderStatus.Completed => false,

            OrderStatus.Cancelled => false,

            _ => false
        };

        if (!isValidTransition)
        {
            return false;
        }

        order.Status = parsedStatus;
        order.UpdatedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }


    public async Task<bool> CancelAsync(int id, string? userId = null)
    {
        var query = _context.Orders
            .Where(o => o.OrderId == id);

        if (userId is not null)
        {
            query = query.Where(o => o.UserId == userId);
        }

        var order = await query.FirstOrDefaultAsync();

        if (order is null)
        {
            return false;
        }

        if (order.Status == OrderStatus.Completed ||
            order.Status == OrderStatus.Cancelled)
        {
            return false;
        }

        order.Status = OrderStatus.Cancelled;
        order.UpdatedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }

    private static string GenerateOrderNumber()
    {
        return $"ORD-{DateTime.UtcNow:yyyyMMddHHmmssfff}";
    }

    private static OrderDto MapToDto(Order order)
    {
        return new OrderDto
        {
            OrderId = order.OrderId,
            OrderNumber = order.OrderNumber,
            CustomerName = order.CustomerName,
            CustomerPhone = order.CustomerPhone,
            CustomerAddress = order.CustomerAddress,
            Subtotal = order.Subtotal,
            DeliveryFee = order.DeliveryFee,
            TotalAmount = order.TotalAmount,
            Status = order.Status,
            OrderType = order.OrderType,
            Notes = order.Notes,
            CreatedDate = order.CreatedDate,
            UpdatedDate = order.UpdatedDate,
            Items = order.OrderItems
                .Select(oi => new OrderItemDto
                {
                    OrderItemId = oi.OrderItemId,
                    MenuItemId = oi.MenuItemId,
                    ItemName = oi.MenuItem.ItemName,
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    Subtotal = oi.Subtotal
                })
                .ToList()
        };
    }
}