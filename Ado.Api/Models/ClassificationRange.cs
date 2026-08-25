using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class ClassificationRange
{
    public Guid Id { get; set; }

    public Guid ClassificationTableId { get; set; }

    [Required, MaxLength(200)]
    public string Label { get; set; } = string.Empty;

    public int MinScore { get; set; }

    public int? MaxScore { get; set; }

    public int Order { get; set; }

    public ClassificationTable Table { get; set; } = null!;
}
