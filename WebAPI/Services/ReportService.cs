using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Reports;
using WebAPI.Models.Enums;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class ReportService : IReportService
{
    private readonly AppDbContext _context;

    public ReportService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<SalesReportDto> GetSalesReportAsync(
        DateTime startDate,
        DateTime endDate)
    {
        var orders = _context.Orders
            .AsNoTracking()
            .Where(o =>
                o.Status == OrderStatus.Completed &&
                o.CreatedDate >= startDate &&
                o.CreatedDate < endDate.Date.AddDays(1));

        var totalOrders = await orders.CountAsync();

        var totalSales = await orders
            .SumAsync(o => (decimal?)o.Subtotal) ?? 0;

        var totalDeliveryFees = await orders
            .SumAsync(o => (decimal?)o.DeliveryFee) ?? 0;

        var totalRevenue = await orders
            .SumAsync(o => (decimal?)o.TotalAmount) ?? 0;

        return new SalesReportDto
        {
            StartDate = startDate.Date,
            EndDate = endDate.Date,
            TotalOrders = totalOrders,
            TotalSales = totalSales,
            TotalDeliveryFees = totalDeliveryFees,
            TotalRevenue = totalRevenue,
            AverageOrderValue = totalOrders > 0
                ? totalRevenue / totalOrders
                : 0
        };
    }

    public async Task<OrderReportDto> GetOrderReportAsync(
        DateTime startDate,
        DateTime endDate)
    {
        var orders = _context.Orders
            .AsNoTracking()
            .Where(o =>
                o.CreatedDate >= startDate &&
                o.CreatedDate < endDate.Date.AddDays(1));

        return new OrderReportDto
        {
            StartDate = startDate.Date,
            EndDate = endDate.Date,

            TotalOrders = await orders.CountAsync(),

            PendingOrders = await orders
                .CountAsync(o => o.Status == OrderStatus.Pending),

            ConfirmedOrders = await orders
                .CountAsync(o => o.Status == OrderStatus.Confirmed),

            PreparingOrders = await orders
                .CountAsync(o => o.Status == OrderStatus.Preparing),

            ReadyOrders = await orders
                .CountAsync(o => o.Status == OrderStatus.Ready),

            CompletedOrders = await orders
                .CountAsync(o => o.Status == OrderStatus.Completed),

            CancelledOrders = await orders
                .CountAsync(o => o.Status == OrderStatus.Cancelled),

            DineInOrders = await orders
                .CountAsync(o => o.OrderType == OrderType.DineIn),

            PickupOrders = await orders
                .CountAsync(o => o.OrderType == OrderType.Pickup),

            DeliveryOrders = await orders
                .CountAsync(o => o.OrderType == OrderType.Delivery)
        };
    }

    public async Task<List<PopularItemReportDto>> GetPopularItemsAsync(
    DateTime startDate,
    DateTime endDate)
    {
        return await _context.OrderItems
            .AsNoTracking()
            .Where(oi =>
                oi.Order.Status == OrderStatus.Completed &&
                oi.Order.CreatedDate >= startDate &&
                oi.Order.CreatedDate < endDate.Date.AddDays(1))
            .GroupBy(oi => new
            {
                oi.MenuItemId,
                oi.MenuItem.ItemName
            })
            .Select(group => new PopularItemReportDto
            {
                MenuItemId = group.Key.MenuItemId,
                ItemName = group.Key.ItemName,
                TotalQuantitySold = group.Sum(oi => oi.Quantity),
                TotalSales = group.Sum(oi => oi.Subtotal)
            })
            .OrderByDescending(item => item.TotalQuantitySold)
            .ThenByDescending(item => item.TotalSales)
            .Take(10)
            .ToListAsync();
    }

    public async Task<List<SalesTrendDto>> GetSalesTrendAsync(
    DateTime startDate,
    DateTime endDate)
    {
        return await _context.Orders
            .AsNoTracking()
            .Where(o =>
                o.Status == OrderStatus.Completed &&
                o.CreatedDate >= startDate &&
                o.CreatedDate < endDate.Date.AddDays(1))
            .GroupBy(o => o.CreatedDate.Date)
            .Select(group => new SalesTrendDto
            {
                Date = group.Key,
                TotalOrders = group.Count(),
                TotalSales = group.Sum(o => o.TotalAmount)
            })
            .OrderBy(item => item.Date)
            .ToListAsync();
    }
}