using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class TestResult
{
    public Guid Id { get; set; }

    public Guid PatientId { get; set; }

    public Guid TestId { get; set; }

    public Guid? EvaluatorId { get; set; }

    public string? Colegio { get; set; }

    public string? Diagnostico { get; set; }

    public string? DescripcionResultados { get; set; }

    public string? Clasificacion { get; set; }

    public string? RecomendacionTO { get; set; }

    public string? RecomendacionPsicologo { get; set; }

    public string? ResumenAnamnesis { get; set; }

    public bool InformeEnviado { get; set; }

    public DateTime Date { get; set; }

    [Required, MaxLength(20)]
    public string Status { get; set; } = "pending";

    public Patient Patient { get; set; } = null!;
    public Test Test { get; set; } = null!;
    public User? Evaluator { get; set; }
    public ICollection<Answer> Answers { get; set; } = new List<Answer>();
    public ICollection<Firma> Firmas { get; set; } = new List<Firma>();
}
