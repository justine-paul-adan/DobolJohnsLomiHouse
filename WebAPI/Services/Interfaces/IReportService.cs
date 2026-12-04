using WebAPI.DTOs.Reports;

namespace WebAPI.Services.Interfaces;

public interface IReportService
{
    Task<SalesReportDto> GetSalesReportAsync(
        DateTime startDate,
        DateTime endDate);

    Task<OrderReportDto> GetOrderReportAsync(
        DateTime startDate,
        DateTime endDate);

    Task<List<PopularItemReportDto>> GetPopularItemsAsync(
        DateTime startDate,
        DateTime endDate);

    Task<List<SalesTrendDto>> GetSalesTrendAsync(
        DateTime startDate,
        DateTime endDate);
}