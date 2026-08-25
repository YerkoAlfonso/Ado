using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class AnamnesisModule
{
    public Guid Id { get; set; }

    public Guid AnamnesisTemplateId { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public int Order { get; set; }

    public AnamnesisTemplate AnamnesisTemplate { get; set; } = null!;
    public ICollection<AnamnesisTemplateQuestion> TemplateQuestions { get; set; } = new List<AnamnesisTemplateQuestion>();
}
