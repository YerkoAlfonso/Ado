using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class Module
{
    public Guid Id { get; set; }

    public Guid TestId { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public int Order { get; set; }

    public Test Test { get; set; } = null!;
    public ICollection<ModuleQuestion> ModuleQuestions { get; set; } = new List<ModuleQuestion>();
}
