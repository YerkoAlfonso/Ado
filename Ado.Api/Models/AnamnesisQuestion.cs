using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class AnamnesisQuestion
{
    public Guid Id { get; set; }

    [Required, MaxLength(500)]
    public string Label { get; set; } = string.Empty;

    public string? Description { get; set; }

    [Required, MaxLength(20)]
    public string Type { get; set; } = "text";

    public ICollection<AnamnesisQuestionOption> Options { get; set; } = new List<AnamnesisQuestionOption>();
    public ICollection<AnamnesisTemplateQuestion> TemplateQuestions { get; set; } = new List<AnamnesisTemplateQuestion>();
    public ICollection<AnamnesisAnswer> Answers { get; set; } = new List<AnamnesisAnswer>();
}
