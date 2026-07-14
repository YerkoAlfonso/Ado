using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class TestResult
{
    public Guid Id { get; set; }

    public Guid PatientId { get; set; }

    public Guid TestId { get; set; }

    public Guid? EvaluatorId { get; set; }

    public string? Colegio { get; set; }

    public DateTime Date { get; set; }

    [Required, MaxLength(20)]
    public string Status { get; set; } = "pending";

    public Patient Patient { get; set; } = null!;
    public Test Test { get; set; } = null!;
    public User? Evaluator { get; set; }
    public ICollection<Answer> Answers { get; set; } = new List<Answer>();
}
