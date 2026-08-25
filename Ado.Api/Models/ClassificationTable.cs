using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class ClassificationTable
{
    public Guid Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; }

    public ICollection<ClassificationRange> Ranges { get; set; } = new List<ClassificationRange>();
    public ICollection<Test> Tests { get; set; } = new List<Test>();
}
