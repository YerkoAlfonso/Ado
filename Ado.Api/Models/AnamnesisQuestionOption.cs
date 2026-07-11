using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class AnamnesisQuestionOption
{
    public Guid Id { get; set; }

    public Guid QuestionId { get; set; }

    [Required, MaxLength(100)]
    public string Value { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Label { get; set; } = string.Empty;

    public int Order { get; set; }

    public AnamnesisQuestion Question { get; set; } = null!;
}
