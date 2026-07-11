using System.ComponentModel.DataAnnotations;

namespace Ado.Api.DTOs.Auth;

public class RegisterRequest
{
    [Required, MaxLength(20)]
    public string Rut { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Nombre { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string ApellidoPaterno { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? ApellidoMaterno { get; set; }

    [MaxLength(100)]
    public string? Cargo { get; set; }

    [Required, EmailAddress, MaxLength(200)]
    public string Email { get; set; } = string.Empty;

    [Required, MinLength(6)]
    public string Password { get; set; } = string.Empty;
}
