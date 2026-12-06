
namespace WebAPI.DTOs.Dashboard;

public class PopularMenuDto
{
    public int MenuItemId { get; set; }

    public string ItemName { get; set; } = string.Empty;

    public string? ImageUrl { get; set; }

    public decimal Price { get; set; }

    public int TotalQuantitySold { get; set; }

    public decimal TotalSales { get; set; }
}
