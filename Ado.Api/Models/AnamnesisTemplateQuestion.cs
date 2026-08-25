namespace Ado.Api.Models;

public class AnamnesisTemplateQuestion
{
    public Guid Id { get; set; }
    public Guid TemplateId { get; set; }
    public Guid? ModuleId { get; set; }
    public Guid QuestionId { get; set; }
    public int Order { get; set; }

    public AnamnesisTemplate Template { get; set; } = null!;
    public AnamnesisModule? Module { get; set; }
    public AnamnesisQuestion Question { get; set; } = null!;
}