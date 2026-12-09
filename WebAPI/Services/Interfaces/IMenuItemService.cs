using WebAPI.DTOs.MenuItems;

namespace WebAPI.Services.Interfaces;

public interface IMenuItemService
{
    Task<IEnumerable<MenuItemDto>> GetAllAsync();

    Task<IEnumerable<MenuItemDto>> GetAvailableAsync();

    Task<MenuItemDto?> GetByIdAsync(int id);

    Task<MenuItemDto?> CreateAsync(CreateMenuItemDto dto);

    Task<bool> UpdateAsync(int id, UpdateMenuItemDto dto);

    Task<bool> DeleteAsync(int id);

    Task<string?> UploadImageAsync(int id, IFormFile file);

    Task<bool> RemoveImageAsync(int id);

}