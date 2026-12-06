
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Services.Interfaces;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var summary = await _dashboardService.GetSummaryAsync();

        return Ok(summary);
    }

    [HttpGet("sales-overview")]
    public async Task<IActionResult> GetSalesOverview(
        [FromQuery] string period = "7days")
    {
        try
        {
            var sales = await _dashboardService
                .GetSalesOverviewAsync(period);

            return Ok(sales);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

    [HttpGet("popular-menu")]
    public async Task<IActionResult> GetPopularMenu(
        [FromQuery] int limit = 5)
    {
        try
        {
            var popularMenu = await _dashboardService
                .GetPopularMenuAsync(limit);

            return Ok(popularMenu);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new
            {
                message = ex.Message
            });
        }
    }

}
