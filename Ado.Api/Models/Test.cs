using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class Test
{
    public Guid Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    [MaxLength(5)]
    public string? CodeNotation { get; set; }

    public string? IAModelName { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid? ClassificationTableId { get; set; }
    public ClassificationTable? ClassificationTable { get; set; }

    public ICollection<Module> Modules { get; set; } = new List<Module>();
    public ICollection<TestResult> TestResults { get; set; } = new List<TestResult>();
}
