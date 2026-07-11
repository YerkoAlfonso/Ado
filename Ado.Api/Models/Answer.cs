namespace Ado.Api.Models;

public class Answer
{
    public Guid Id { get; set; }

    public Guid TestResultId { get; set; }

    public Guid QuestionId { get; set; }

    public int Value { get; set; }

    public TestResult TestResult { get; set; } = null!;
    public Question Question { get; set; } = null!;
}
