
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.DTOs.MenuItems;
using WebAPI.Services.Interfaces;

namespace WebAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MenuItemsController : ControllerBase
{
    private readonly IMenuItemService _menuItemService;

    public MenuItemsController(IMenuItemService menuItemService)
    {
        _menuItemService = menuItemService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MenuItemDto>>> GetAll()
    {
        var menuItems = await _menuItemService.GetAllAsync();

        return Ok(menuItems);
    }

    [HttpGet("available")]
    public async Task<ActionResult<IEnumerable<MenuItemDto>>> GetAvailable()
    {
        var menuItems = await _menuItemService.GetAvailableAsync();

        return Ok(menuItems);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MenuItemDto>> GetById(int id)
    {
        var menuItem = await _menuItemService.GetByIdAsync(id);

        if (menuItem is null)
        {
            return NotFound(new
            {
                message = "Menu item not found."
            });
        }

        return Ok(menuItem);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<MenuItemDto>> Create(
        CreateMenuItemDto dto)
    {
        var menuItem = await _menuItemService.CreateAsync(dto);

        if (menuItem is null)
        {
            return BadRequest(new
            {
                message = "The specified category does not exist."
            });
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = menuItem.MenuItemId },
            menuItem);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id,
        UpdateMenuItemDto dto)
    {
        var updated = await _menuItemService.UpdateAsync(id, dto);

        if (!updated)
        {
            return NotFound(new
            {
                message = "Menu item or category not found."
            });
        }

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _menuItemService.DeleteAsync(id);

        if (!deleted)
        {
            return NotFound(new
            {
                message = "Menu item not found."
            });
        }

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpPost("{id:int}/image")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadImage(
        int id,
        IFormFile file)
    {
        if (file is null || file.Length == 0)
        {
            return BadRequest(new
            {
                message = "Please select an image."
            });
        }

        var allowedExtensions = new[]
        {
            ".jpg",
            ".jpeg",
            ".png",
            ".webp"
        };

        var extension = Path.GetExtension(file.FileName)
            .ToLowerInvariant();

        if (!allowedExtensions.Contains(extension))
        {
            return BadRequest(new
            {
                message = "Only JPG, JPEG, PNG, and WEBP images are allowed."
            });
        }

        const long maxFileSize = 5 * 1024 * 1024;

        if (file.Length > maxFileSize)
        {
            return BadRequest(new
            {
                message = "Image size must not exceed 5 MB."
            });
        }

        var imageUrl = await _menuItemService.UploadImageAsync(id, file);

        if (imageUrl is null)
        {
            return NotFound(new
            {
                message = "Menu item not found."
            });
        }

        return Ok(new
        {
            message = "Menu item image uploaded successfully.",
            imageUrl
        });
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}/image")]
    public async Task<IActionResult> RemoveImage(int id)
    {
        var removed = await _menuItemService.RemoveImageAsync(id);

        if (!removed)
        {
            return NotFound(new
            {
                message = "Menu item not found."
            });
        }

        return Ok(new
        {
            message = "Menu item image removed successfully."
        });
    }
}
