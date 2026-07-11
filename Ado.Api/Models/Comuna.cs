using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class Comuna
{
    public Guid Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public Guid RegionId { get; set; }

    public Region Region { get; set; } = null!;

    public ICollection<Patient> Patients { get; set; } = new List<Patient>();
}
