using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.Categories;
using WebAPI.Models;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class CategoryServiceTests
{
    private static AppDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new AppDbContext(options);
    }

    [Fact]
    public async Task CreateAsync_WithValidData_CreatesCategory()
    {
        // Arrange
        using var context = CreateContext();

        var service = new CategoryService(context);

        var dto = new CreateCategoryDto
        {
            CategoryName = "Noodles",
            Description = "Lomi and noodle dishes"
        };

        // Act
        var result = await service.CreateAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.CategoryId > 0);
        Assert.Equal("Noodles", result.CategoryName);
        Assert.Equal("Lomi and noodle dishes", result.Description);
        Assert.True(result.IsActive);
    }

    [Fact]
    public async Task GetAllAsync_ReturnsAllCategories()
    {
        // Arrange
        using var context = CreateContext();

        context.Categories.AddRange(
            new Category { CategoryName = "Noodles" },
            new Category { CategoryName = "Drinks" }
        );

        await context.SaveChangesAsync();

        var service = new CategoryService(context);

        // Act
        var result = await service.GetAllAsync();

        // Assert
        Assert.Equal(2, result.Count());
    }

    [Fact]
    public async Task GetByIdAsync_WithExistingId_ReturnsCategory()
    {
        // Arrange
        using var context = CreateContext();

        var category = new Category
        {
            CategoryName = "Noodles"
        };

        context.Categories.Add(category);
        await context.SaveChangesAsync();

        var service = new CategoryService(context);

        // Act
        var result = await service.GetByIdAsync(category.CategoryId);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Noodles", result.CategoryName);
    }

    [Fact]
    public async Task UpdateAsync_WithExistingId_UpdatesCategory()
    {
        // Arrange
        using var context = CreateContext();

        var category = new Category
        {
            CategoryName = "Noodles"
        };

        context.Categories.Add(category);
        await context.SaveChangesAsync();

        var service = new CategoryService(context);

        var dto = new UpdateCategoryDto
        {
            CategoryName = "Rice Meals",
            Description = "Different rice meals",
            IsActive = true
        };

        // Act
        var result = await service.UpdateAsync(category.CategoryId, dto);

        // Assert
        Assert.True(result);

        var updatedCategory = await context.Categories
            .FindAsync(category.CategoryId);

        Assert.NotNull(updatedCategory);
        Assert.Equal("Rice Meals", updatedCategory.CategoryName);
    }

    [Fact]
    public async Task DeleteAsync_WithExistingId_DeletesCategory()
    {
        // Arrange
        using var context = CreateContext();

        var category = new Category
        {
            CategoryName = "Temporary Category"
        };

        context.Categories.Add(category);
        await context.SaveChangesAsync();

        var service = new CategoryService(context);

        // Act
        var result = await service.DeleteAsync(category.CategoryId);

        // Assert
        Assert.True(result);

        var deletedCategory = await context.Categories
            .FindAsync(category.CategoryId);

        Assert.Null(deletedCategory);
    }

    
[Fact]
public async Task DeleteAsync_WithExistingMenuItems_ReturnsFalse()
{
    // Arrange
    using var context = CreateContext();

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
        Price = 99
    };

    context.MenuItems.Add(menuItem);
    await context.SaveChangesAsync();

    var service = new CategoryService(context);

    // Act
    var result = await service.DeleteAsync(category.CategoryId);

    // Assert
    Assert.False(result);

    var existingCategory = await context.Categories
        .FindAsync(category.CategoryId);

    Assert.NotNull(existingCategory);
}

}