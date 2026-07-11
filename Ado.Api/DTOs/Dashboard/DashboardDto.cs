namespace Ado.Api.DTOs.Dashboard;

public class DashboardDto
{
    public int PatientCount { get; set; }
    public int TestCount { get; set; }
    public int ResultCount { get; set; }
    public int PendingCount { get; set; }
    public List<RecentResultDto> RecentResults { get; set; } = new();
}

public class RecentResultDto
{
    public Guid Id { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string TestName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Status { get; set; } = string.Empty;
}
