using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class Patient
{
    public Guid Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(50)]
    public string? Sexo { get; set; }

    [MaxLength(200)]
    public string? Email1 { get; set; }

    [MaxLength(200)]
    public string? Email2 { get; set; }

    [MaxLength(20)]
    public string? Rut { get; set; }

    [MaxLength(50)]
    public string? Phone { get; set; }

    public DateTime? BirthDate { get; set; }

    public string? Notes { get; set; }

    public DateTime CreatedAt { get; set; }

    public Guid? RegionId { get; set; }
    public Region? Region { get; set; }

    public Guid? ComunaId { get; set; }
    public Comuna? Comuna { get; set; }

    public bool RequiereApoderado { get; set; }

    [MaxLength(200)]
    public string? ApoderadoNombre { get; set; }

    [MaxLength(20)]
    public string? ApoderadoRut { get; set; }

    [MaxLength(50)]
    public string? ApoderadoTelefono { get; set; }

    [MaxLength(200)]
    public string? ApoderadoEmail { get; set; }

    [MaxLength(50)]
    public string? ApoderadoParentesco { get; set; }

    public ICollection<TestResult> TestResults { get; set; } = new List<TestResult>();
    public ICollection<AnamnesisRecord> AnamnesisRecords { get; set; } = new List<AnamnesisRecord>();
}
