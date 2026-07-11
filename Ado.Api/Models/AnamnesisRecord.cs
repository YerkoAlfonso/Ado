namespace Ado.Api.Models;

public class AnamnesisRecord
{
    public Guid Id { get; set; }

    public Guid PatientId { get; set; }

    public Guid TemplateId { get; set; }

    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public Patient Patient { get; set; } = null!;
    public AnamnesisTemplate Template { get; set; } = null!;
    public ICollection<AnamnesisAnswer> Answers { get; set; } = new List<AnamnesisAnswer>();
}
