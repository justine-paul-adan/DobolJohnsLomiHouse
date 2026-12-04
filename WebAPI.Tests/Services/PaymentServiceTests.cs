
using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Payments;
using WebAPI.Models;
using WebAPI.Models.Enums;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class PaymentServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static async Task<Order> CreateOrderAsync(
    AppDbContext context,
    OrderStatus status = OrderStatus.Pending,
    string? userId = null)
    {
        var order = new Order
        {
            OrderNumber = $"ORD-{Guid.NewGuid():N}",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            Subtotal = 198,
            DeliveryFee = 50,
            TotalAmount = 248,
            Status = status,
            UserId = userId
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        return order;
    }

    [Fact]
    public async Task GetByIdAsync_WithMatchingUserId_ReturnsPayment()
    {
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            userId: "customer-1");

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.GCash,
            Status = PaymentStatus.Pending
        };

        context.Payments.Add(payment);
        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var result = await service.GetByIdAsync(
            payment.PaymentId,
            "customer-1");

        Assert.NotNull(result);
        Assert.Equal(payment.PaymentId, result.PaymentId);
    }

    [Fact]
    public async Task GetByIdAsync_WithDifferentUserId_ReturnsNull()
    {
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            userId: "customer-1");

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.GCash,
            Status = PaymentStatus.Pending
        };

        context.Payments.Add(payment);
        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var result = await service.GetByIdAsync(
            payment.PaymentId,
            "customer-2");

        Assert.Null(result);
    }

    [Fact]
    public async Task GetByOrderIdAsync_WithMatchingUserId_ReturnsPayment()
    {
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            userId: "customer-1");

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.GCash,
            Status = PaymentStatus.Pending
        };

        context.Payments.Add(payment);
        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var result = await service.GetByOrderIdAsync(
            order.OrderId,
            "customer-1");

        Assert.NotNull(result);
        Assert.Equal(order.OrderNumber, result.OrderNumber);
    }

    [Fact]
    public async Task GetByOrderIdAsync_WithDifferentUserId_ReturnsNull()
    {
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            userId: "customer-1");

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.GCash,
            Status = PaymentStatus.Pending
        };

        context.Payments.Add(payment);
        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var result = await service.GetByOrderIdAsync(
            order.OrderId,
            "customer-2");

        Assert.Null(result);
    }
    [Fact]
    public async Task CreateAsync_WithMatchingUserId_CreatesPayment()
    {
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            userId: "customer-1");

        var service = new PaymentService(context);

        var dto = new CreatePaymentDto
        {
            OrderId = order.OrderId,
            Method = PaymentMethod.GCash
        };

        var result = await service.CreateAsync(dto, "customer-1");

        Assert.NotNull(result);
        Assert.Equal(order.OrderId, result.OrderId);
        Assert.Equal(order.TotalAmount, result.Amount);
    }

    [Fact]
    public async Task CreateAsync_WithDifferentUserId_ReturnsNull()
    {
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            userId: "customer-1");

        var service = new PaymentService(context);

        var dto = new CreatePaymentDto
        {
            OrderId = order.OrderId,
            Method = PaymentMethod.GCash
        };

        var result = await service.CreateAsync(dto, "customer-2");

        Assert.Null(result);

        var paymentExists = await context.Payments
            .AnyAsync(p => p.OrderId == order.OrderId);

        Assert.False(paymentExists);
    }

    [Fact]
    public async Task CreateAsync_WithValidOrder_CreatesPaymentUsingOrderTotal()
    {
        // Arrange
        using var context = CreateContext();

        var order = await CreateOrderAsync(context);

        var service = new PaymentService(context);

        var dto = new CreatePaymentDto
        {
            OrderId = order.OrderId,
            Method = PaymentMethod.Cash,
            ReferenceNumber = "CASH-001"
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.PaymentId > 0);
        Assert.Equal(order.TotalAmount, result.Amount);
        Assert.Equal(PaymentMethod.Cash, result.Method);
        Assert.Equal(PaymentStatus.Pending, result.Status);
        Assert.Equal("CASH-001", result.ReferenceNumber);
        Assert.Null(result.PaidDate);
    }

    [Fact]
    public async Task CreateAsync_WithDuplicatePayment_ReturnsNull()
    {
        // Arrange
        using var context = CreateContext();

        var order = await CreateOrderAsync(context);

        context.Payments.Add(new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.Cash,
            Status = PaymentStatus.Pending
        });

        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var dto = new CreatePaymentDto
        {
            OrderId = order.OrderId,
            Method = PaymentMethod.GCash
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task CreateAsync_WithCancelledOrder_ReturnsNull()
    {
        // Arrange
        using var context = CreateContext();

        var order = await CreateOrderAsync(
            context,
            OrderStatus.Cancelled);

        var service = new PaymentService(context);

        var dto = new CreatePaymentDto
        {
            OrderId = order.OrderId,
            Method = PaymentMethod.Cash
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task GetByOrderIdAsync_WithExistingPayment_ReturnsPayment()
    {
        // Arrange
        using var context = CreateContext();

        var order = await CreateOrderAsync(context);

        context.Payments.Add(new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.GCash,
            Status = PaymentStatus.Pending
        });

        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        // Act
        var result = await service.GetByOrderIdAsync(order.OrderId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(order.OrderNumber, result.OrderNumber);
        Assert.Equal(PaymentMethod.GCash, result.Method);
        Assert.Equal(248, result.Amount);
    }

    [Fact]
    public async Task UpdateStatusAsync_FromPendingToPaid_UpdatesPaidDate()
    {
        // Arrange
        using var context = CreateContext();

        var order = await CreateOrderAsync(context);

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.Cash,
            Status = PaymentStatus.Pending
        };

        context.Payments.Add(payment);
        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var dto = new UpdatePaymentStatusDto
        {
            Status = PaymentStatus.Paid
        };

        // Act
        var result = await service.UpdateStatusAsync(
            payment.PaymentId,
            dto);

        // Assert
        Assert.True(result);

        var updatedPayment = await context.Payments
            .FindAsync(payment.PaymentId);

        Assert.NotNull(updatedPayment);
        Assert.Equal(PaymentStatus.Paid, updatedPayment.Status);
        Assert.NotNull(updatedPayment.PaidDate);
    }

    [Fact]
    public async Task UpdateStatusAsync_FromRefundedToPaid_ReturnsFalse()
    {
        // Arrange
        using var context = CreateContext();

        var order = await CreateOrderAsync(context);

        var payment = new Payment
        {
            OrderId = order.OrderId,
            Amount = order.TotalAmount,
            Method = PaymentMethod.Cash,
            Status = PaymentStatus.Refunded
        };

        context.Payments.Add(payment);
        await context.SaveChangesAsync();

        var service = new PaymentService(context);

        var dto = new UpdatePaymentStatusDto
        {
            Status = PaymentStatus.Paid
        };

        // Act
        var result = await service.UpdateStatusAsync(
            payment.PaymentId,
            dto);

        // Assert
        Assert.False(result);

        var unchangedPayment = await context.Payments
            .FindAsync(payment.PaymentId);

        Assert.NotNull(unchangedPayment);
        Assert.Equal(PaymentStatus.Refunded, unchangedPayment.Status);
    }
}
