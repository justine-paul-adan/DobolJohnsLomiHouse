
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Dashboard;
using WebAPI.Models.Identity;
using WebAPI.Models.Enums;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public DashboardService(
        AppDbContext context,
        UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var orders = _context.Orders.AsNoTracking();

        var totalCustomers = await _userManager
            .GetUsersInRoleAsync("Customer");

        return new DashboardSummaryDto
        {
            TotalOrders = await orders.CountAsync(),

            TotalRevenue = await orders
                .Where(o => o.Status == OrderStatus.Completed)
                .SumAsync(o => (decimal?)o.TotalAmount) ?? 0,

            TotalCustomers = totalCustomers.Count,

            PendingOrders = await orders.CountAsync(
                o => o.Status == OrderStatus.Pending),

            ConfirmedOrders = await orders.CountAsync(
                o => o.Status == OrderStatus.Confirmed),

            PreparingOrders = await orders.CountAsync(
                o => o.Status == OrderStatus.Preparing),

            ReadyOrders = await orders.CountAsync(
                o => o.Status == OrderStatus.Ready),

            CompletedOrders = await orders.CountAsync(
                o => o.Status == OrderStatus.Completed),

            CancelledOrders = await orders.CountAsync(
                o => o.Status == OrderStatus.Cancelled)
        };
    }

    public async Task<IEnumerable<SalesOverviewDto>>
        GetSalesOverviewAsync(string period)
    {
        var today = DateTime.UtcNow.Date;

        DateTime startDate;
        DateTime endDate;
        bool groupByMonth;

        switch (period.ToLowerInvariant())
        {
            case "7days":
                startDate = today.AddDays(-6);
                endDate = today.AddDays(1);
                groupByMonth = false;
                break;

            case "30days":
                startDate = today.AddDays(-29);
                endDate = today.AddDays(1);
                groupByMonth = false;
                break;

            case "monthly":
                startDate = new DateTime(
                    today.Year,
                    today.Month,
                    1
                ).AddMonths(-11);

                endDate = new DateTime(
                    today.Year,
                    today.Month,
                    1
                ).AddMonths(1);

                groupByMonth = true;
                break;

            default:
                throw new ArgumentException(
                    "Invalid sales overview period."
                );
        }

        var sales = await _context.Orders
            .AsNoTracking()
            .Where(o =>
                o.Status == OrderStatus.Completed &&
                o.CreatedDate >= startDate &&
                o.CreatedDate < endDate)
            .GroupBy(o => new
            {
                o.CreatedDate.Year,
                o.CreatedDate.Month,
                Day = groupByMonth ? 1 : o.CreatedDate.Day
            })
            .Select(group => new
            {
                group.Key.Year,
                group.Key.Month,
                group.Key.Day,
                TotalRevenue = group.Sum(o => o.TotalAmount),
                TotalOrders = group.Count()
            })
            .ToListAsync();

        var salesLookup = sales.ToDictionary(
            x => (x.Year, x.Month, x.Day)
        );

        var result = new List<SalesOverviewDto>();

        for (
            var date = startDate;
            date < endDate;
            date = groupByMonth
                ? date.AddMonths(1)
                : date.AddDays(1))
        {
            var key = (
                date.Year,
                date.Month,
                groupByMonth ? 1 : date.Day
            );

            salesLookup.TryGetValue(key, out var sale);

            result.Add(new SalesOverviewDto
            {
                Period = groupByMonth
                    ? date.ToString("MMM yyyy")
                    : date.ToString("dd MMM"),

                TotalRevenue = sale?.TotalRevenue ?? 0,

                TotalOrders = sale?.TotalOrders ?? 0
            });
        }

        return result;
    }

    public async Task<IEnumerable<PopularMenuDto>>
        GetPopularMenuAsync(int limit = 5)
    {
        if (limit <= 0)
        {
            throw new ArgumentException(
                "Limit must be greater than zero."
            );
        }

        var popularMenu = await _context.OrderItems
            .AsNoTracking()
            .Where(oi =>
                oi.Order.Status == OrderStatus.Completed)
            .GroupBy(oi => new
            {
                oi.MenuItemId,
                oi.MenuItem.ItemName,
                oi.MenuItem.ImageUrl,
                oi.MenuItem.Price
            })
            .Select(group => new PopularMenuDto
            {
                MenuItemId = group.Key.MenuItemId,
                ItemName = group.Key.ItemName,
                ImageUrl = group.Key.ImageUrl,
                Price = group.Key.Price,
                TotalQuantitySold = group.Sum(
                    oi => oi.Quantity),
                TotalSales = group.Sum(
                    oi => oi.Subtotal)
            })
            .OrderByDescending(item => item.TotalQuantitySold)
            .ThenByDescending(item => item.TotalSales)
            .Take(limit)
            .ToListAsync();

        return popularMenu;
    }
}
