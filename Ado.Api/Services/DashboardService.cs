using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.Dashboard;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;

    public DashboardService(AppDbContext context) => _context = context;

    public async Task<DashboardDto> GetDashboardAsync()
    {
        var patientCount = await _context.Patients.CountAsync();
        var testCount = await _context.Tests.CountAsync();
        var resultCount = await _context.TestResults.CountAsync();
        var pendingCount = await _context.TestResults
            .CountAsync(r => r.Status == "pending");

        var recentResults = await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .OrderByDescending(r => r.Date)
            .Take(10)
            .Select(r => new RecentResultDto
            {
                Id = r.Id,
                PatientName = r.Patient.Name,
                TestName = r.Test.Name,
                Date = r.Date,
                Status = r.Status
            })
            .ToListAsync();

        return new DashboardDto
        {
            PatientCount = patientCount,
            TestCount = testCount,
            ResultCount = resultCount,
            PendingCount = pendingCount,
            RecentResults = recentResults
        };
    }
}
