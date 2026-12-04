using WebAPI.DTOs.Dashboard;

namespace WebAPI.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
}