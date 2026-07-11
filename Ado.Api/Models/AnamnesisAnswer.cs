namespace Ado.Api.Models;

public class AnamnesisAnswer
{
    public Guid Id { get; set; }

    public Guid RecordId { get; set; }

    public Guid QuestionId { get; set; }

    public string Value { get; set; } = string.Empty;

    public AnamnesisRecord Record { get; set; } = null!;
    public AnamnesisQuestion Question { get; set; } = null!;
}
