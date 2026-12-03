
using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.MenuItems;
using WebAPI.Models;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class MenuItemServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    private static async Task<Category> CreateCategoryAsync(
        AppDbContext context)
    {
        var category = new Category
        {
            CategoryName = "Noodles"
        };

        context.Categories.Add(category);
        await context.SaveChangesAsync();

        return category;
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllMenuItems()
    {
        // Arrange
        using var context = CreateContext();

        var category = await CreateCategoryAsync(context);

        context.MenuItems.AddRange(
            new MenuItem
            {
                ItemCode = "LOM001",
                ItemName = "Regular Lomi",
                CategoryId = category.CategoryId,
                Price = 99
            },
            new MenuItem
            {
                ItemCode = "LOM002",
                ItemName = "Special Lomi",
                CategoryId = category.CategoryId,
                Price = 149
            }
        );

        await context.SaveChangesAsync();

        var service = new MenuItemService(context);

        // Act
        var result = await service.GetAllAsync();

        // Assert
        Assert.Equal(2, result.Count());
    }


    [Fact]
    public async Task GetAvailableAsync_ReturnsOnlyAvailableMenuItems()
    {
        // Arrange
        using var context = CreateContext();

        var category = await CreateCategoryAsync(context);

        context.MenuItems.AddRange(
            new MenuItem
            {
                ItemCode = "LOM001",
                ItemName = "Regular Lomi",
                CategoryId = category.CategoryId,
                Price = 99,
                IsAvailable = true
            },
            new MenuItem
            {
                ItemCode = "LOM002",
                ItemName = "Special Lomi",
                CategoryId = category.CategoryId,
                Price = 149,
                IsAvailable = false
            }
        );

        await context.SaveChangesAsync();

        var service = new MenuItemService(context);

        // Act
        var result = (await service.GetAvailableAsync()).ToList();

        // Assert
        Assert.Single(result);
        Assert.Equal("Regular Lomi", result[0].ItemName);
        Assert.True(result[0].IsAvailable);
    }


    [Fact]
    public async Task GetByIdAsync_WithExistingId_ReturnsMenuItem()
    {
        // Arrange
        using var context = CreateContext();

        var category = await CreateCategoryAsync(context);

        var menuItem = new MenuItem
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi",
            CategoryId = category.CategoryId,
            Price = 99
        };

        context.MenuItems.Add(menuItem);
        await context.SaveChangesAsync();

        var service = new MenuItemService(context);

        // Act
        var result = await service.GetByIdAsync(menuItem.MenuItemId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Regular Lomi", result.ItemName);
        Assert.Equal("Noodles", result.CategoryName);
    }

    [Fact]
    public async Task CreateAsync_WithValidData_CreatesMenuItem()
    {
        // Arrange
        using var context = CreateContext();

        var category = await CreateCategoryAsync(context);

        var service = new MenuItemService(context);

        var dto = new CreateMenuItemDto
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi",
            CategoryId = category.CategoryId,
            Price = 99,
            IsAvailable = true
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.MenuItemId > 0);
        Assert.Equal("Regular Lomi", result.ItemName);
        Assert.Equal(99, result.Price);
        Assert.Equal("Noodles", result.CategoryName);
    }

    [Fact]
    public async Task CreateAsync_WithInvalidCategory_ReturnsNull()
    {
        // Arrange
        using var context = CreateContext();

        var service = new MenuItemService(context);

        var dto = new CreateMenuItemDto
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi",
            CategoryId = 999,
            Price = 99
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingId_UpdatesMenuItem()
    {
        // Arrange
        using var context = CreateContext();

        var category = await CreateCategoryAsync(context);

        var menuItem = new MenuItem
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi",
            CategoryId = category.CategoryId,
            Price = 99
        };

        context.MenuItems.Add(menuItem);
        await context.SaveChangesAsync();

        var service = new MenuItemService(context);

        var dto = new UpdateMenuItemDto
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi Updated",
            CategoryId = category.CategoryId,
            Price = 109,
            IsAvailable = true
        };

        // Act
        var result = await service.UpdateAsync(menuItem.MenuItemId, dto);

        // Assert
        Assert.True(result);

        var updatedMenuItem = await context.MenuItems
            .FindAsync(menuItem.MenuItemId);

        Assert.NotNull(updatedMenuItem);
        Assert.Equal("Regular Lomi Updated", updatedMenuItem.ItemName);
        Assert.Equal(109, updatedMenuItem.Price);
    }

    [Fact]
    public async Task DeleteAsync_WithExistingId_SoftDeletesMenuItem()
    {
        // Arrange
        using var context = CreateContext();

        var category = await CreateCategoryAsync(context);

        var menuItem = new MenuItem
        {
            ItemCode = "LOM001",
            ItemName = "Regular Lomi",
            CategoryId = category.CategoryId,
            Price = 99,
            IsAvailable = true
        };

        context.MenuItems.Add(menuItem);
        await context.SaveChangesAsync();

        var service = new MenuItemService(context);

        // Act
        var result = await service.DeleteAsync(menuItem.MenuItemId);

        // Assert
        Assert.True(result);

        var deletedMenuItem = await context.MenuItems
            .FindAsync(menuItem.MenuItemId);

        Assert.NotNull(deletedMenuItem);
        Assert.False(deletedMenuItem.IsAvailable);
    }
}
