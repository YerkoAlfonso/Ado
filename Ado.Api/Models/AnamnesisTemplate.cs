using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class AnamnesisTemplate
{
    public Guid Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public DateTime CreatedAt { get; set; }

    public ICollection<AnamnesisTemplateQuestion> TemplateQuestions { get; set; } = new List<AnamnesisTemplateQuestion>();
    public ICollection<AnamnesisModule> Modules { get; set; } = new List<AnamnesisModule>();
    public ICollection<AnamnesisRecord> Records { get; set; } = new List<AnamnesisRecord>();
}
