namespace Ado.Api.Models;

public class ModuleQuestion
{
    public Guid Id { get; set; }
    public Guid ModuleId { get; set; }
    public Guid QuestionId { get; set; }
    public int Order { get; set; }

    public Module Module { get; set; } = null!;
    public Question Question { get; set; } = null!;
}
