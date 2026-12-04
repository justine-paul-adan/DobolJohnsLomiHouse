using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Dashboard;
using WebAPI.Models.Enums;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;
    private readonly UserManager<WebAPI.Models.Identity.ApplicationUser> _userManager;

    public DashboardService(
        AppDbContext context,
        UserManager<WebAPI.Models.Identity.ApplicationUser> userManager)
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
                .CountAsync(o => o.Status == OrderStatus.Cancelled)
        };
    }
}