namespace Ado.Api.DTOs.Patients;

public class PatientDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Sexo { get; set; }
    public string? Email1 { get; set; }
    public string? Email2 { get; set; }
    public string? Rut { get; set; }
    public string? Phone { get; set; }
    public DateTime? BirthDate { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public Guid? RegionId { get; set; }
    public string? RegionName { get; set; }
    public Guid? ComunaId { get; set; }
    public string? ComunaName { get; set; }
    public bool RequiereApoderado { get; set; }
    public string? ApoderadoNombre { get; set; }
    public string? ApoderadoRut { get; set; }
    public string? ApoderadoTelefono { get; set; }
    public string? ApoderadoEmail { get; set; }
    public string? ApoderadoParentesco { get; set; }
}

public class CreatePatientRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Sexo { get; set; }
    public string? Email1 { get; set; }
    public string? Email2 { get; set; }
    public string? Rut { get; set; }
    public string? Phone { get; set; }
    public DateTime? BirthDate { get; set; }
    public string? Notes { get; set; }
    public Guid? RegionId { get; set; }
    public Guid? ComunaId { get; set; }
    public bool RequiereApoderado { get; set; }
    public string? ApoderadoNombre { get; set; }
    public string? ApoderadoRut { get; set; }
    public string? ApoderadoTelefono { get; set; }
    public string? ApoderadoEmail { get; set; }
    public string? ApoderadoParentesco { get; set; }
}

public class UpdatePatientRequest
{
    public string? Name { get; set; }
    public string? Sexo { get; set; }
    public string? Email1 { get; set; }
    public string? Email2 { get; set; }
    public string? Rut { get; set; }
    public string? Phone { get; set; }
    public DateTime? BirthDate { get; set; }
    public string? Notes { get; set; }
    public Guid? RegionId { get; set; }
    public Guid? ComunaId { get; set; }
    public bool? RequiereApoderado { get; set; }
    public string? ApoderadoNombre { get; set; }
    public string? ApoderadoRut { get; set; }
    public string? ApoderadoTelefono { get; set; }
    public string? ApoderadoEmail { get; set; }
    public string? ApoderadoParentesco { get; set; }
}
