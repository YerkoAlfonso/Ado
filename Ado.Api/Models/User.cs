using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class User
{
    public Guid Id { get; set; }

    [Required, MaxLength(20)]
    public string Rut { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Nombre { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string ApellidoPaterno { get; set; } = string.Empty;

    [MaxLength(100)]
    public string ApellidoMaterno { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Cargo { get; set; } = string.Empty;

    [Required, MaxLength(200)]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }
}
