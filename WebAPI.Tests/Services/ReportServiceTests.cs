using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.Models;
using WebAPI.Models.Enums;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class ReportServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    [Fact]
    public async Task GetSalesReportAsync_WithCompletedOrders_ReturnsCorrectTotals()
    {
        // Arrange
        using var context = CreateContext();

        var startDate = new DateTime(2026, 12, 1);
        var endDate = new DateTime(2026, 12, 4);

        context.Orders.AddRange(
            new Order
            {
                OrderNumber = "ORD-001",
                CustomerName = "Customer One",
                CustomerPhone = "09111111111",
                Status = OrderStatus.Completed,
                Subtotal = 200,
                DeliveryFee = 60,
                TotalAmount = 260,
                CreatedDate = new DateTime(2026, 12, 1, 10, 0, 0)
            },
            new Order
            {
                OrderNumber = "ORD-002",
                CustomerName = "Customer Two",
                CustomerPhone = "09222222222",
                Status = OrderStatus.Completed,
                Subtotal = 300,
                DeliveryFee = 0,
                TotalAmount = 300,
                CreatedDate = new DateTime(2026, 12, 2, 12, 0, 0)
            },
            new Order
            {
                OrderNumber = "ORD-003",
                CustomerName = "Customer Three",
                CustomerPhone = "09333333333",
                Status = OrderStatus.Pending,
                Subtotal = 500,
                DeliveryFee = 60,
                TotalAmount = 560,
                CreatedDate = new DateTime(2026, 12, 3, 14, 0, 0)
            }
        );

        await context.SaveChangesAsync();

        var service = new ReportService(context);

        // Act
        var result = await service.GetSalesReportAsync(startDate, endDate);

        // Assert
        Assert.Equal(2, result.TotalOrders);
        Assert.Equal(500m, result.TotalSales);
        Assert.Equal(60m, result.TotalDeliveryFees);
        Assert.Equal(560m, result.TotalRevenue);
        Assert.Equal(280m, result.AverageOrderValue);
    }

    [Fact]
    public async Task GetOrderReportAsync_WithExistingOrders_ReturnsCorrectStatistics()
    {
        // Arrange
        using var context = CreateContext();

        var startDate = new DateTime(2026, 12, 1);
        var endDate = new DateTime(2026, 12, 4);

        context.Orders.AddRange(
            new Order
            {
                OrderNumber = "ORD-001",
                CustomerName = "Customer One",
                CustomerPhone = "09111111111",
                Status = OrderStatus.Pending,
                OrderType = OrderType.DineIn,
                CreatedDate = new DateTime(2026, 12, 1)
            },
            new Order
            {
                OrderNumber = "ORD-002",
                CustomerName = "Customer Two",
                CustomerPhone = "09222222222",
                Status = OrderStatus.Confirmed,
                OrderType = OrderType.Pickup,
                CreatedDate = new DateTime(2026, 12, 2)
            },
            new Order
            {
                OrderNumber = "ORD-003",
                CustomerName = "Customer Three",
                CustomerPhone = "09333333333",
                Status = OrderStatus.Completed,
                OrderType = OrderType.Delivery,
                CreatedDate = new DateTime(2026, 12, 3)
            },
            new Order
            {
                OrderNumber = "ORD-004",
                CustomerName = "Customer Four",
                CustomerPhone = "09444444444",
                Status = OrderStatus.Cancelled,
                OrderType = OrderType.DineIn,
                CreatedDate = new DateTime(2026, 12, 3)
            }
        );

        await context.SaveChangesAsync();

        var service = new ReportService(context);

        // Act
        var result = await service.GetOrderReportAsync(startDate, endDate);

        // Assert
        Assert.Equal(4, result.TotalOrders);

        Assert.Equal(1, result.PendingOrders);
        Assert.Equal(1, result.ConfirmedOrders);
        Assert.Equal(0, result.PreparingOrders);
        Assert.Equal(0, result.ReadyOrders);
        Assert.Equal(1, result.CompletedOrders);
        Assert.Equal(1, result.CancelledOrders);

        Assert.Equal(2, result.DineInOrders);
        Assert.Equal(1, result.PickupOrders);
        Assert.Equal(1, result.DeliveryOrders);
    }

    [Fact]
    public async Task GetPopularItemsAsync_WithCompletedOrders_ReturnsTopSellingItems()
    {
        // Arrange
        using var context = CreateContext();

        var category = new Category
        {
            CategoryName = "Lomi"
        };

        var itemOne = new MenuItem
        {
            ItemCode = "LOMI-001",
            ItemName = "Special Lomi",
            Category = category,
            Price = 150
        };

        var itemTwo = new MenuItem
        {
            ItemCode = "LOMI-002",
            ItemName = "Regular Lomi",
            Category = category,
            Price = 100
        };

        var completedOrder = new Order
        {
            OrderNumber = "ORD-001",
            CustomerName = "Customer One",
            CustomerPhone = "09111111111",
            Status = OrderStatus.Completed,
            CreatedDate = new DateTime(2026, 12, 2)
        };

        var pendingOrder = new Order
        {
            OrderNumber = "ORD-002",
            CustomerName = "Customer Two",
            CustomerPhone = "09222222222",
            Status = OrderStatus.Pending,
            CreatedDate = new DateTime(2026, 12, 3)
        };

        context.OrderItems.AddRange(
            new OrderItem
            {
                Order = completedOrder,
                MenuItem = itemOne,
                Quantity = 5,
                UnitPrice = 150,
                Subtotal = 750
            },
            new OrderItem
            {
                Order = completedOrder,
                MenuItem = itemTwo,
                Quantity = 3,
                UnitPrice = 100,
                Subtotal = 300
            },
            new OrderItem
            {
                Order = pendingOrder,
                MenuItem = itemTwo,
                Quantity = 10,
                UnitPrice = 100,
                Subtotal = 1000
            }
        );

        await context.SaveChangesAsync();

        var service = new ReportService(context);

        // Act
        var result = await service.GetPopularItemsAsync(
            new DateTime(2026, 12, 1),
            new DateTime(2026, 12, 4));

        // Assert
        Assert.Equal(2, result.Count);

        Assert.Equal("Special Lomi", result[0].ItemName);
        Assert.Equal(5, result[0].TotalQuantitySold);
        Assert.Equal(750m, result[0].TotalSales);

        Assert.Equal("Regular Lomi", result[1].ItemName);
        Assert.Equal(3, result[1].TotalQuantitySold);
        Assert.Equal(300m, result[1].TotalSales);
    }

    [Fact]
    public async Task GetSalesTrendAsync_WithCompletedOrders_ReturnsDailySales()
    {
        // Arrange
        using var context = CreateContext();

        context.Orders.AddRange(
            new Order
            {
                OrderNumber = "ORD-001",
                CustomerName = "Customer One",
                CustomerPhone = "09111111111",
                Status = OrderStatus.Completed,
                TotalAmount = 260,
                CreatedDate = new DateTime(2026, 12, 1, 10, 0, 0)
            },
            new Order
            {
                OrderNumber = "ORD-002",
                CustomerName = "Customer Two",
                CustomerPhone = "09222222222",
                Status = OrderStatus.Completed,
                TotalAmount = 300,
                CreatedDate = new DateTime(2026, 12, 1, 15, 0, 0)
            },
            new Order
            {
                OrderNumber = "ORD-003",
                CustomerName = "Customer Three",
                CustomerPhone = "09333333333",
                Status = OrderStatus.Completed,
                TotalAmount = 150,
                CreatedDate = new DateTime(2026, 12, 2, 11, 0, 0)
            },
            new Order
            {
                OrderNumber = "ORD-004",
                CustomerName = "Customer Four",
                CustomerPhone = "09444444444",
                Status = OrderStatus.Pending,
                TotalAmount = 500,
                CreatedDate = new DateTime(2026, 12, 2, 14, 0, 0)
            }
        );

        await context.SaveChangesAsync();

        var service = new ReportService(context);

        // Act
        var result = await service.GetSalesTrendAsync(
            new DateTime(2026, 12, 1),
            new DateTime(2026, 12, 4));

        // Assert
        Assert.Equal(2, result.Count);

        Assert.Equal(new DateTime(2026, 12, 1), result[0].Date);
        Assert.Equal(2, result[0].TotalOrders);
        Assert.Equal(560m, result[0].TotalSales);

        Assert.Equal(new DateTime(2026, 12, 2), result[1].Date);
        Assert.Equal(1, result[1].TotalOrders);
        Assert.Equal(150m, result[1].TotalSales);
    }

}