
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using WebAPI.Data;
using WebAPI.DTOs.Orders;
using WebAPI.Models;
using WebAPI.Models.Enums;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class OrderServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static async Task<MenuItem> CreateMenuItemAsync(
        AppDbContext context,
        bool isAvailable = true)
    {
        var category = new Category
        {
            CategoryName = "Noodles"
        };

        context.Categories.Add(category);
        await context.SaveChangesAsync();

        var menuItem = new MenuItem
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi",
            CategoryId = category.CategoryId,
            Price = 99,
            IsAvailable = isAvailable
        };

        context.MenuItems.Add(menuItem);
        await context.SaveChangesAsync();

        return menuItem;
    }

    private static CreateOrderDto CreateOrderDto(
        int menuItemId,
        OrderType orderType = OrderType.Delivery)
    {
        return new CreateOrderDto
        {
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            CustomerAddress = "Santa Rosa, Laguna",
            OrderType = orderType,
            Items = new List<CreateOrderItemDto>
            {
                new()
                {
                    MenuItemId = menuItemId,
                    Quantity = 2
                }
            }
        };
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllOrders()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);

        context.Orders.AddRange(
            new Order
            {
                OrderNumber = "ORD-001",
                CustomerName = "Customer One",
                CustomerPhone = "09111111111",
                OrderType = OrderType.DineIn,
                OrderItems = new List<OrderItem>
                {
                    new()
                    {
                        MenuItemId = menuItem.MenuItemId,
                        Quantity = 1,
                        UnitPrice = 99,
                        Subtotal = 99
                    }
                }
            },
            new Order
            {
                OrderNumber = "ORD-002",
                CustomerName = "Customer Two",
                CustomerPhone = "09222222222",
                OrderType = OrderType.Delivery,
                DeliveryFee = 60,
                OrderItems = new List<OrderItem>
                {
                    new()
                    {
                        MenuItemId = menuItem.MenuItemId,
                        Quantity = 2,
                        UnitPrice = 99,
                        Subtotal = 198
                    }
                }
            }
        );

        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.GetAllAsync();

        // Assert
        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_WithExistingId_ReturnsOrder()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);

        var order = new Order
        {
            OrderNumber = "ORD-001",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            OrderType = OrderType.DineIn,
            OrderItems = new List<OrderItem>
            {
                new()
                {
                    MenuItemId = menuItem.MenuItemId,
                    Quantity = 2,
                    UnitPrice = 99,
                    Subtotal = 198
                }
            }
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.GetByIdAsync(order.OrderId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Juan Dela Cruz", result.CustomerName);
        Assert.Equal(OrderType.DineIn, result.OrderType);
        Assert.Single(result.Items);
    }

    [Fact]
    public async Task GetByIdAsync_WithMatchingUserId_ReturnsOrder()
    {
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);

        var order = new Order
        {
            OrderNumber = "ORD-OWN-001",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            UserId = "customer-1",
            OrderType = OrderType.DineIn,
            OrderItems = new List<OrderItem>
        {
            new()
            {
                MenuItemId = menuItem.MenuItemId,
                Quantity = 1,
                UnitPrice = 99,
                Subtotal = 99
            }
        }
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        var result = await service.GetByIdAsync(
            order.OrderId,
            "customer-1");

        Assert.NotNull(result);
        Assert.Equal("Juan Dela Cruz", result.CustomerName);
    }

    [Fact]
    public async Task GetByIdAsync_WithDifferentUserId_ReturnsNull()
    {
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);

        var order = new Order
        {
            OrderNumber = "ORD-OWN-002",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            UserId = "customer-1",
            OrderType = OrderType.DineIn,
            OrderItems = new List<OrderItem>
        {
            new()
            {
                MenuItemId = menuItem.MenuItemId,
                Quantity = 1,
                UnitPrice = 99,
                Subtotal = 99
            }
        }
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        var result = await service.GetByIdAsync(
            order.OrderId,
            "customer-2");

        Assert.Null(result);
    }
    [Fact]
    public async Task GetByOderNumberAsync_WithExistingOrderNumber_ReturnsOrder()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);

        var order = new Order
        {
            OrderNumber = "ORD-001",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            OrderType = OrderType.DineIn,
            OrderItems = new List<OrderItem>
            {
                new()
                {
                    MenuItemId = menuItem.MenuItemId,
                    Quantity = 2,
                    UnitPrice = 99,
                    Subtotal = 198
                }
            }
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.GetByOrderNumberAsync(order.OrderNumber);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Juan Dela Cruz", result.CustomerName);
        Assert.Equal(OrderType.DineIn, result.OrderType);
        Assert.Single(result.Items);
    }

    [Fact]
    public async Task CreateAsync_WithValidData_CreatesOrderAndCalculatesTotal()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);
        var service = new OrderService(context);
        var dto = CreateOrderDto(menuItem.MenuItemId);

        // Act
        var result = await service.CreateAsync(dto, null);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(198m, result.Subtotal);
        Assert.Equal(60m, result.DeliveryFee);
        Assert.Equal(258m, result.TotalAmount);
        Assert.Equal(OrderType.Delivery, result.OrderType);
        Assert.Equal(OrderStatus.Pending, result.Status);
        Assert.Single(result.Items);
        Assert.Equal(99m, result.Items[0].UnitPrice);
    }

    [Fact]
    public async Task CreateAsync_WithDuplicateMenuItems_CombinesQuantities()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);
        var service = new OrderService(context);

        var dto = new CreateOrderDto
        {
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            OrderType = OrderType.Delivery,
            Items = new List<CreateOrderItemDto>
            {
                new()
                {
                    MenuItemId = menuItem.MenuItemId,
                    Quantity = 2
                },
                new()
                {
                    MenuItemId = menuItem.MenuItemId,
                    Quantity = 3
                }
            }
        };

        // Act
        var result = await service.CreateAsync(dto, null);

        // Assert
        Assert.NotNull(result);
        Assert.Single(result.Items);
        Assert.Equal(5, result.Items[0].Quantity);
        Assert.Equal(495m, result.Subtotal);
        Assert.Equal(60m, result.DeliveryFee);
        Assert.Equal(555m, result.TotalAmount);
    }

    [Fact]
    public async Task CreateAsync_WithDuplicateItemsExceedingQuantityLimit_ReturnsNull()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);
        var service = new OrderService(context);

        var dto = new CreateOrderDto
        {
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            OrderType = OrderType.Delivery,
            Items = new List<CreateOrderItemDto>
            {
                new()
                {
                    MenuItemId = menuItem.MenuItemId,
                    Quantity = 60
                },
                new()
                {
                    MenuItemId = menuItem.MenuItemId,
                    Quantity = 50
                }
            }
        };

        // Act
        var result = await service.CreateAsync(dto, null);

        // Assert
        Assert.Null(result);
        Assert.Empty(context.Orders);
    }

    [Fact]
    public async Task CreateAsync_WithInvalidMenuItem_ReturnsNull()
    {
        // Arrange
        using var context = CreateContext();

        var service = new OrderService(context);
        var dto = CreateOrderDto(999);

        // Act
        var result = await service.CreateAsync(dto, null);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task CreateAsync_WithUnavailableMenuItem_ReturnsNull()
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(
            context,
            isAvailable: false);

        var service = new OrderService(context);
        var dto = CreateOrderDto(menuItem.MenuItemId);

        // Act
        var result = await service.CreateAsync(dto, null);

        // Assert
        Assert.Null(result);
    }

    [Theory]
    [InlineData(OrderType.DineIn, 0)]
    [InlineData(OrderType.Pickup, 0)]
    [InlineData(OrderType.Delivery, 60)]
    public async Task CreateAsync_CalculatesDeliveryFeeBasedOnOrderType(
        OrderType orderType,
        decimal expectedDeliveryFee)
    {
        // Arrange
        using var context = CreateContext();

        var menuItem = await CreateMenuItemAsync(context);
        var service = new OrderService(context);
        var dto = CreateOrderDto(menuItem.MenuItemId, orderType);

        // Act
        var result = await service.CreateAsync(dto, null);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(orderType, result.OrderType);
        Assert.Equal(expectedDeliveryFee, result.DeliveryFee);
        Assert.Equal(
            result.Subtotal + expectedDeliveryFee,
            result.TotalAmount);
    }



    [Fact]
    public async Task CancelAsync_WithCompletedOrder_ReturnsFalse()
    {
        // Arrange
        using var context = CreateContext();

        var order = new Order
        {
            OrderNumber = "ORD-001",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            Status = OrderStatus.Completed
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.CancelAsync(order.OrderId);

        // Assert
        Assert.False(result);

        var unchangedOrder = await context.Orders
            .FindAsync(order.OrderId);

        Assert.NotNull(unchangedOrder);
        Assert.Equal(OrderStatus.Completed, unchangedOrder.Status);
    }

    [Fact]
    public async Task CancelAsync_WithPendingOrder_ReturnsTrue()
    {
        // Arrange
        using var context = CreateContext();

        var order = new Order
        {
            OrderNumber = "ORD-002",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            Status = OrderStatus.Pending
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.CancelAsync(order.OrderId);

        // Assert
        Assert.True(result);

        var cancelledOrder = await context.Orders
            .FindAsync(order.OrderId);

        Assert.NotNull(cancelledOrder);
        Assert.Equal(OrderStatus.Cancelled, cancelledOrder.Status);
        Assert.NotNull(cancelledOrder.UpdatedDate);
    }

    [Fact]
    public async Task CancelAsync_WithAlreadyCancelledOrder_ReturnsFalse()
    {
        // Arrange
        using var context = CreateContext();

        var order = new Order
        {
            OrderNumber = "ORD-003",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            Status = OrderStatus.Cancelled
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.CancelAsync(order.OrderId);

        // Assert
        Assert.False(result);

        var unchangedOrder = await context.Orders
            .FindAsync(order.OrderId);

        Assert.NotNull(unchangedOrder);
        Assert.Equal(OrderStatus.Cancelled, unchangedOrder.Status);
    }

    [Theory]
    [InlineData("Pending", "Confirmed", true)]
    [InlineData("Confirmed", "Preparing", true)]
    [InlineData("Preparing", "Ready", true)]
    [InlineData("Ready", "Completed", true)]
    [InlineData("Pending", "Cancelled", true)]
    [InlineData("Pending", "Completed", false)]
    [InlineData("Confirmed", "Ready", false)]
    [InlineData("Completed", "Preparing", false)]
    [InlineData("Cancelled", "Confirmed", false)]
    [InlineData("Pending", "InvalidStatus", false)]
    public async Task UpdateStatusAsync_ValidatesStatusTransitions(
        string currentStatus,
        string newStatus,
        bool expectedResult)
    {
        // Arrange
        using var context = CreateContext();

        var order = new Order
        {
            OrderNumber = "ORD-001",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            Status = Enum.Parse<OrderStatus>(currentStatus)
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        // Act
        var result = await service.UpdateStatusAsync(
            order.OrderId,
            newStatus);

        // Assert
        Assert.Equal(expectedResult, result);

        var updatedOrder = await context.Orders
            .FindAsync(order.OrderId);

        Assert.NotNull(updatedOrder);

        var expectedStatus = expectedResult
            ? Enum.Parse<OrderStatus>(newStatus)
            : Enum.Parse<OrderStatus>(currentStatus);

        Assert.Equal(expectedStatus, updatedOrder.Status);
    }

    [Theory]
    [InlineData("123456789")]
    [InlineData("0917123456")]
    [InlineData("08171234567")]
    [InlineData("abcdefghijk")]
    public void CreateOrderDto_WithInvalidPhoneNumber_FailsValidation(
        string phoneNumber)
    {
        var dto = new CreateOrderDto
        {
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = phoneNumber,
            OrderType = OrderType.Delivery,
            Items = new List<CreateOrderItemDto>
            {
                new()
                {
                    MenuItemId = 1,
                    Quantity = 2
                }
            }
        };

        var results = ValidateDto(dto);

        Assert.Contains(
            results,
            result => result.MemberNames.Contains(
                nameof(WebAPI.DTOs.Orders.CreateOrderDto.CustomerPhone)));
    }

    [Fact]
    public void CreateOrderDto_WithWhitespaceCustomerName_FailsValidation()
    {
        var dto = new CreateOrderDto
        {
            CustomerName = "   ",
            CustomerPhone = "09171234567",
            OrderType = OrderType.Delivery,
            Items = new List<CreateOrderItemDto>
            {
                new()
                {
                    MenuItemId = 1,
                    Quantity = 2
                }
            }
        };

        var results = ValidateDto(dto);

        Assert.Contains(
            results,
            result => result.MemberNames.Contains(
                nameof(WebAPI.DTOs.Orders.CreateOrderDto.CustomerName)));
    }

    [Fact]
    public void CreateOrderDto_WithInvalidOrderType_FailsValidation()
    {
        var dto = new CreateOrderDto
        {
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            OrderType = (OrderType)999,
            Items = new List<CreateOrderItemDto>
            {
                new()
                {
                    MenuItemId = 1,
                    Quantity = 2
                }
            }
        };

        var results = ValidateDto(dto);

        Assert.Contains(
            results,
            result => result.MemberNames.Contains(
                nameof(WebAPI.DTOs.Orders.CreateOrderDto.OrderType)));
    }

    private static IList<ValidationResult> ValidateDto(
        CreateOrderDto dto)
    {
        var results = new List<ValidationResult>();
        var context = new ValidationContext(dto);

        Validator.TryValidateObject(
            dto,
            context,
            results,
            validateAllProperties: true);

        return results;
    }

    [Fact]
    public async Task GetByOrderNumberAsync_WithMatchingUserId_ReturnsOrder()
    {
        using var context = CreateContext();
        var menuItem = await CreateMenuItemAsync(context);

        var order = new Order
        {
            OrderNumber = "ORD-OWN-002",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            UserId = "customer-1",
            OrderType = OrderType.DineIn,
            OrderItems = new List<OrderItem>
        {
            new()
            {
                MenuItemId = menuItem.MenuItemId,
                Quantity = 1,
                UnitPrice = 99,
                Subtotal = 99
            }
        }
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        var result = await service.GetByOrderNumberAsync(
            "ORD-OWN-002",
            "customer-1");

        Assert.NotNull(result);
        Assert.Equal("ORD-OWN-002", result.OrderNumber);
    }

    [Fact]
    public async Task GetByOrderNumberAsync_WithDifferentUserId_ReturnsNull()
    {
        using var context = CreateContext();
        var menuItem = await CreateMenuItemAsync(context);

        var order = new Order
        {
            OrderNumber = "ORD-OWN-003",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            UserId = "customer-1",
            OrderType = OrderType.DineIn,
            OrderItems = new List<OrderItem>
        {
            new()
            {
                MenuItemId = menuItem.MenuItemId,
                Quantity = 1,
                UnitPrice = 99,
                Subtotal = 99
            }
        }
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        var result = await service.GetByOrderNumberAsync(
            "ORD-OWN-003",
            "customer-2");

        Assert.Null(result);
    }

    [Fact]
    public async Task CancelAsync_WithMatchingUserId_CancelsOrder()
    {
        using var context = CreateContext();

        var order = new Order
        {
            OrderNumber = "ORD-CANCEL-001",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            UserId = "customer-1",
            OrderType = OrderType.DineIn,
            Status = OrderStatus.Pending
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        var result = await service.CancelAsync(order.OrderId, "customer-1");

        Assert.True(result);

        var updatedOrder = await context.Orders.FindAsync(order.OrderId);
        Assert.Equal(OrderStatus.Cancelled, updatedOrder!.Status);
    }

    [Fact]
    public async Task CancelAsync_WithDifferentUserId_ReturnsFalse()
    {
        using var context = CreateContext();

        var order = new Order
        {
            OrderNumber = "ORD-CANCEL-002",
            CustomerName = "Juan Dela Cruz",
            CustomerPhone = "09171234567",
            UserId = "customer-1",
            OrderType = OrderType.DineIn,
            Status = OrderStatus.Pending
        };

        context.Orders.Add(order);
        await context.SaveChangesAsync();

        var service = new OrderService(context);

        var result = await service.CancelAsync(order.OrderId, "customer-2");

        Assert.False(result);

        var unchangedOrder = await context.Orders.FindAsync(order.OrderId);
        Assert.Equal(OrderStatus.Pending, unchangedOrder!.Status);
    }
}
