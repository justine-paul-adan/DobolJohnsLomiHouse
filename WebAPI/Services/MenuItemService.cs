using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.MenuItems;
using WebAPI.Models;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class MenuItemService : IMenuItemService
{
    private readonly AppDbContext _context;

    public MenuItemService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<MenuItemDto>> GetAllAsync()
    {
        return await _context.MenuItems
            .AsNoTracking()
            .Include(m => m.Category)
            .Select(m => new MenuItemDto
            {
                MenuItemId = m.MenuItemId,
                ItemCode = m.ItemCode,
                ItemName = m.ItemName,
                Description = m.Description,
                CategoryId = m.CategoryId,
                CategoryName = m.Category.CategoryName,
                Price = m.Price,
                ImageUrl = m.ImageUrl,
                IsAvailable = m.IsAvailable,
                CreatedDate = m.CreatedDate,
                UpdatedDate = m.UpdatedDate
            })
            .ToListAsync();
    }

    public async Task<IEnumerable<MenuItemDto>> GetAvailableAsync()
    {
        return await _context.MenuItems
            .AsNoTracking()
            .Include(m => m.Category)
            .Where(m => m.IsAvailable)
            .Select(m => new MenuItemDto
            {
                MenuItemId = m.MenuItemId,
                ItemCode = m.ItemCode,
                ItemName = m.ItemName,
                Description = m.Description,
                CategoryId = m.CategoryId,
                CategoryName = m.Category.CategoryName,
                Price = m.Price,
                ImageUrl = m.ImageUrl,
                IsAvailable = m.IsAvailable,
                CreatedDate = m.CreatedDate,
                UpdatedDate = m.UpdatedDate
            })
            .ToListAsync();
    }

    public async Task<MenuItemDto?> GetByIdAsync(int id)
    {
        return await _context.MenuItems
            .AsNoTracking()
            .Include(m => m.Category)
            .Where(m => m.MenuItemId == id)
            .Select(m => new MenuItemDto
            {
                MenuItemId = m.MenuItemId,
                ItemCode = m.ItemCode,
                ItemName = m.ItemName,
                Description = m.Description,
                CategoryId = m.CategoryId,
                CategoryName = m.Category.CategoryName,
                Price = m.Price,
                ImageUrl = m.ImageUrl,
                IsAvailable = m.IsAvailable,
                CreatedDate = m.CreatedDate,
                UpdatedDate = m.UpdatedDate
            })
            .FirstOrDefaultAsync();
    }

    public async Task<MenuItemDto?> CreateAsync(CreateMenuItemDto dto)
    {
        var categoryExists = await _context.Categories
            .AnyAsync(c => c.CategoryId == dto.CategoryId);

        if (!categoryExists)
        {
            return null;
        }

        var menuItem = new MenuItem
        {
            ItemCode = dto.ItemCode.Trim(),
            ItemName = dto.ItemName.Trim(),
            Description = dto.Description?.Trim(),
            CategoryId = dto.CategoryId,
            Price = dto.Price,
            ImageUrl = dto.ImageUrl?.Trim(),
            IsAvailable = dto.IsAvailable
        };

        _context.MenuItems.Add(menuItem);

        await _context.SaveChangesAsync();

        return await GetByIdAsync(menuItem.MenuItemId);
    }

    public async Task<bool> UpdateAsync(
        int id,
        UpdateMenuItemDto dto)
    {
        var menuItem = await _context.MenuItems
            .FirstOrDefaultAsync(m => m.MenuItemId == id);

        if (menuItem is null)
        {
            return false;
        }

        var categoryExists = await _context.Categories
            .AnyAsync(c => c.CategoryId == dto.CategoryId);

        if (!categoryExists)
        {
            return false;
        }

        menuItem.ItemCode = dto.ItemCode.Trim();
        menuItem.ItemName = dto.ItemName.Trim();
        menuItem.Description = dto.Description?.Trim();
        menuItem.CategoryId = dto.CategoryId;
        menuItem.Price = dto.Price;
        menuItem.ImageUrl = dto.ImageUrl?.Trim();
        menuItem.IsAvailable = dto.IsAvailable;
        menuItem.UpdatedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var menuItem = await _context.MenuItems
            .FirstOrDefaultAsync(m => m.MenuItemId == id);

        if (menuItem is null)
        {
            return false;
        }

        menuItem.IsAvailable = false;
        menuItem.UpdatedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return true;
    }
}