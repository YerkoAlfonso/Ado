using Ado.Api.DTOs.Dashboard;

namespace Ado.Api.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardDto> GetDashboardAsync();
}
