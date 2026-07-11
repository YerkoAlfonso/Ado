using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class Region
{
    public Guid Id { get; set; }

    [Required, MaxLength(10)]
    public string Code { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public ICollection<Comuna> Comunas { get; set; } = new List<Comuna>();
}
