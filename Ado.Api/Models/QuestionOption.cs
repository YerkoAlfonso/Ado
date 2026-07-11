namespace Ado.Api.Models;

public class QuestionOption
{
    public Guid Id { get; set; }

    public Guid QuestionId { get; set; }

    public int Value { get; set; }

    public string Label { get; set; } = string.Empty;

    public Question Question { get; set; } = null!;
}
