using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Ado.Api.Data;
using Ado.Api.DTOs.Auth;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<TokenResponse> LoginAsync(LoginRequest request)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email);
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Credenciales inválidas");

        return new TokenResponse
        {
            Token = GenerateToken(user),
            User = MapUserInfo(user)
        };
    }

    public async Task<TokenResponse> RegisterAsync(RegisterRequest request)
    {
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            throw new InvalidOperationException("El email ya está registrado");

        var user = new User
        {
            Id = Guid.NewGuid(),
            Rut = request.Rut,
            Nombre = request.Nombre,
            ApellidoPaterno = request.ApellidoPaterno,
            ApellidoMaterno = request.ApellidoMaterno ?? string.Empty,
            Cargo = request.Cargo ?? string.Empty,
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return new TokenResponse
        {
            Token = GenerateToken(user),
            User = MapUserInfo(user)
        };
    }

    public async Task<UserInfo?> GetCurrentUserAsync(Guid userId)
    {
        var user = await _context.Users.FindAsync(userId);
        return user == null ? null : MapUserInfo(user);
    }

    private string GenerateToken(User user)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, $"{user.Nombre} {user.ApellidoPaterno}"),
            new Claim("rut", user.Rut),
            new Claim(ClaimTypes.Role, user.Cargo ?? "Basico")
        };

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(
                double.Parse(_configuration["Jwt:ExpireMinutes"] ?? "120")),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static UserInfo MapUserInfo(User user) => new()
    {
        Id = user.Id,
        Rut = user.Rut,
        Nombre = user.Nombre,
        ApellidoPaterno = user.ApellidoPaterno,
        ApellidoMaterno = user.ApellidoMaterno,
        Cargo = user.Cargo,
        Email = user.Email
    };
}
