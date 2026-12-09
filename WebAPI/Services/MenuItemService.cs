
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.EntityFrameworkCore;
using WebAPI.Data;
using WebAPI.DTOs.MenuItems;
using WebAPI.Models;
using WebAPI.Services.Interfaces;

namespace WebAPI.Services;

public class MenuItemService : IMenuItemService
{
    private readonly AppDbContext _context;
    private readonly Cloudinary _cloudinary;
    private readonly ILogger<MenuItemService> _logger;

    public MenuItemService(
        AppDbContext context,
        Cloudinary cloudinary,
        ILogger<MenuItemService> logger)
    {
        _context = context;
        _cloudinary = cloudinary;
        _logger = logger;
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

    public async Task<string?> UploadImageAsync(
        int id,
        IFormFile file)
    {
        var menuItem = await _context.MenuItems
            .FirstOrDefaultAsync(m => m.MenuItemId == id);

        if (menuItem is null)
        {
            return null;
        }

        // Keep the existing image URL until the new image is saved.
        var oldImageUrl = menuItem.ImageUrl;

        using var stream = file.OpenReadStream();

        var uploadParams = new ImageUploadParams
        {
            File = new FileDescription(file.FileName, stream),
            Folder = "dobol-johns/menu-items",
            PublicId = Guid.NewGuid().ToString()
        };

        var uploadResult = await _cloudinary.UploadAsync(uploadParams);

        if (uploadResult.Error is not null ||
            string.IsNullOrWhiteSpace(uploadResult.SecureUrl?.ToString()) ||
            string.IsNullOrWhiteSpace(uploadResult.PublicId))
        {
            throw new InvalidOperationException(
                "Failed to upload menu item image to Cloudinary.");
        }

        // Update the database with the new image.
        menuItem.ImageUrl = uploadResult.SecureUrl.ToString();
        menuItem.UpdatedDate = DateTime.UtcNow;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch
        {
            // Database save failed. Attempt to remove the newly uploaded image.
            try
            {
                await DeleteCloudinaryImageAsync(uploadResult.PublicId);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Unable to clean up the newly uploaded Cloudinary image {PublicId}.",
                    uploadResult.PublicId);
            }

            throw;
        }

        // The new image is safely saved.
        // Now we can remove the previous Cloudinary image.
        var oldPublicId = GetCloudinaryPublicId(oldImageUrl);

        if (!string.IsNullOrWhiteSpace(oldPublicId))
        {
            try
            {
                await DeleteCloudinaryImageAsync(oldPublicId);
            }
            catch (Exception ex)
            {
                // Do not fail the successful image replacement
                // just because cleanup of the old image failed.
                _logger.LogWarning(
                    ex,
                    "Unable to delete the previous Cloudinary image {PublicId}.",
                    oldPublicId);
            }
        }

        return menuItem.ImageUrl;
    }

    private async Task DeleteCloudinaryImageAsync(string publicId)
    {
        var deletionParams = new DeletionParams(publicId);

        var deletionResult = await _cloudinary.DestroyAsync(deletionParams);

        if (deletionResult.Error is not null)
        {
            throw new InvalidOperationException(
                $"Cloudinary image deletion failed: {deletionResult.Error.Message}");
        }
    }

    private static string? GetCloudinaryPublicId(string? imageUrl)
    {
        if (string.IsNullOrWhiteSpace(imageUrl) ||
            !Uri.TryCreate(imageUrl, UriKind.Absolute, out var uri))
        {
            return null;
        }

        // Only process URLs hosted by Cloudinary.
        if (!uri.Host.EndsWith(
            "cloudinary.com",
            StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }

        var segments = uri.Segments;

        var uploadIndex = Array.FindIndex(
            segments,
            segment => segment.Trim('/') == "upload");

        if (uploadIndex < 0)
        {
            return null;
        }

        var startIndex = uploadIndex + 1;

        // Skip the version segment, for example v1234567890.
        if (startIndex < segments.Length)
        {
            var version = segments[startIndex].Trim('/');

            if (version.Length > 1 &&
                version[0] == 'v' &&
                version[1..].All(char.IsDigit))
            {
                startIndex++;
            }
        }

        if (startIndex >= segments.Length)
        {
            return null;
        }

        var publicId = string.Join(
            "",
            segments.Skip(startIndex));

        publicId = Uri.UnescapeDataString(publicId);

        // Remove the file extension.
        var extensionIndex = publicId.LastIndexOf('.');

        if (extensionIndex > publicId.LastIndexOf('/'))
        {
            publicId = publicId[..extensionIndex];
        }

        return string.IsNullOrWhiteSpace(publicId)
            ? null
            : publicId;
    }


    public async Task<bool> RemoveImageAsync(int id)
    {
        var menuItem = await _context.MenuItems
            .FirstOrDefaultAsync(m => m.MenuItemId == id);

        if (menuItem is null)
        {
            return false;
        }

        if (string.IsNullOrWhiteSpace(menuItem.ImageUrl))
        {
            return true;
        }

        // Get the Cloudinary public ID before clearing the URL.
        var oldPublicId = GetCloudinaryPublicId(menuItem.ImageUrl);

        // Clear the image reference in the database first.
        menuItem.ImageUrl = null;
        menuItem.UpdatedDate = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        // Delete the Cloudinary image after the database save succeeds.
        if (!string.IsNullOrWhiteSpace(oldPublicId))
        {
            try
            {
                await DeleteCloudinaryImageAsync(oldPublicId);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(
                    ex,
                    "Unable to delete Cloudinary image {PublicId} for menu item {MenuItemId}.",
                    oldPublicId,
                    id);
            }
        }

        return true;
    }

}
