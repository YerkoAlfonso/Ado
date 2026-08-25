using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Ado.Api.Models;

[Table("Firmas")]
public class Firma
{
    public Guid Id { get; set; }

    public Guid TestResultId { get; set; }

    [MaxLength(200)]
    public string Nombre { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? Cargo { get; set; }

    public string? TextoExtra { get; set; }

    public string? ImagenBase64 { get; set; }

    public int Orden { get; set; }

    public TestResult TestResult { get; set; } = null!;
}
