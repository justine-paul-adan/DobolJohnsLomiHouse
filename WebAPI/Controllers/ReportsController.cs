using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using WebAPI.Services.Interfaces;

namespace WebAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
[Authorize(Roles = "Admin")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("sales")]
    public async Task<IActionResult> GetSalesReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate)
    {
        var report = await _reportService.GetSalesReportAsync(
            startDate,
            endDate);

        return Ok(report);
    }

    [HttpGet("orders")]
    public async Task<IActionResult> GetOrderReport(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate)
    {
        var report = await _reportService.GetOrderReportAsync(
            startDate,
            endDate);

        return Ok(report);
    }

    [HttpGet("popular-items")]
    public async Task<IActionResult> GetPopularItems(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate)
    {
        var report = await _reportService.GetPopularItemsAsync(
            startDate,
            endDate);

        return Ok(report);
    }

    [HttpGet("sales-trend")]
    public async Task<IActionResult> GetSalesTrend(
        [FromQuery] DateTime startDate,
        [FromQuery] DateTime endDate)
    {
        var report = await _reportService.GetSalesTrendAsync(
            startDate,
            endDate);

        return Ok(report);
    }
}