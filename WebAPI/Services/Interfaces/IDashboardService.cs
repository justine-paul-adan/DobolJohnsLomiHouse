
using WebAPI.DTOs.Dashboard;

namespace WebAPI.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();

    Task<IEnumerable<SalesOverviewDto>> GetSalesOverviewAsync(
        string period
    );

    Task<IEnumerable<PopularMenuDto>> GetPopularMenuAsync(
        int limit = 5
    );
}
