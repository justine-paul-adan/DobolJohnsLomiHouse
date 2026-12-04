using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Moq;
using WebAPI.Data;
using WebAPI.Models;
using WebAPI.Models.Enums;
using WebAPI.Models.Identity;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class DashboardServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static Mock<UserManager<ApplicationUser>> CreateUserManager(
        int customerCount)
    {
        var store = new Mock<IUserStore<ApplicationUser>>();

        var userManager = new Mock<UserManager<ApplicationUser>>(
            store.Object,
            null!,
            null!,
            null!,
            null!,
            null!,
            null!,
            null!,
            null!);

        var customers = Enumerable.Range(1, customerCount)
            .Select(i => new ApplicationUser
            {
                Id = $"customer-{i}",
                UserName = $"customer{i}@test.com"
            })
            .ToList();

        userManager
            .Setup(x => x.GetUsersInRoleAsync("Customer"))
            .ReturnsAsync(customers);

        return userManager;
    }

    [Fact]
    public async Task GetSummaryAsync_WithExistingOrders_ReturnsCorrectSummary()
    {
        // Arrange
        using var context = CreateContext();

        context.Orders.AddRange(
            new Order
            {
                OrderNumber = "ORD-001",
                CustomerName = "Customer One",
                CustomerPhone = "09111111111",
                Status = OrderStatus.Pending,
                TotalAmount = 258
            },
            new Order
            {
                OrderNumber = "ORD-002",
                CustomerName = "Customer Two",
                CustomerPhone = "09222222222",
                Status = OrderStatus.Confirmed,
                TotalAmount = 198
            },
            new Order
            {
                OrderNumber = "ORD-003",
                CustomerName = "Customer Three",
                CustomerPhone = "09333333333",
                Status = OrderStatus.Preparing,
                TotalAmount = 300
            },
            new Order
            {
                OrderNumber = "ORD-004",
                CustomerName = "Customer Four",
                CustomerPhone = "09444444444",
                Status = OrderStatus.Ready,
                TotalAmount = 400
            },
            new Order
            {
                OrderNumber = "ORD-005",
                CustomerName = "Customer Five",
                CustomerPhone = "09555555555",
                Status = OrderStatus.Completed,
                TotalAmount = 500
            },
            new Order
            {
                OrderNumber = "ORD-006",
                CustomerName = "Customer Six",
                CustomerPhone = "09666666666",
                Status = OrderStatus.Completed,
                TotalAmount = 700
            },
            new Order
            {
                OrderNumber = "ORD-007",
                CustomerName = "Customer Seven",
                CustomerPhone = "09777777777",
                Status = OrderStatus.Cancelled,
                TotalAmount = 250
            }
        );

        await context.SaveChangesAsync();

        var userManager = CreateUserManager(3);

        var service = new DashboardService(
            context,
            userManager.Object);

        // Act
        var result = await service.GetSummaryAsync();

        // Assert
        Assert.Equal(7, result.TotalOrders);
        Assert.Equal(1200m, result.TotalRevenue);
        Assert.Equal(3, result.TotalCustomers);

        Assert.Equal(1, result.PendingOrders);
        Assert.Equal(1, result.ConfirmedOrders);
        Assert.Equal(1, result.PreparingOrders);
        Assert.Equal(1, result.ReadyOrders);
        Assert.Equal(2, result.CompletedOrders);
        Assert.Equal(1, result.CancelledOrders);
    }

    [Fact]
    public async Task GetSummaryAsync_WithNoOrders_ReturnsZeroValues()
    {
        // Arrange
        using var context = CreateContext();

        var userManager = CreateUserManager(0);

        var service = new DashboardService(
            context,
            userManager.Object);

        // Act
        var result = await service.GetSummaryAsync();

        // Assert
        Assert.Equal(0, result.TotalOrders);
        Assert.Equal(0m, result.TotalRevenue);
        Assert.Equal(0, result.TotalCustomers);

        Assert.Equal(0, result.PendingOrders);
        Assert.Equal(0, result.ConfirmedOrders);
        Assert.Equal(0, result.PreparingOrders);
        Assert.Equal(0, result.ReadyOrders);
        Assert.Equal(0, result.CompletedOrders);
        Assert.Equal(0, result.CancelledOrders);
    }
}