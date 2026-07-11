using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.Users;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _context;

    public UserService(AppDbContext context) => _context = context;

    public async Task<List<UserDto>> GetAllAsync() =>
        await _context.Users
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => MapDto(u))
            .ToListAsync();

    public async Task<UserDto?> GetByIdAsync(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        return user == null ? null : MapDto(user);
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request)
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
        return MapDto(user);
    }

    public async Task<UserDto?> UpdateAsync(Guid id, UpdateUserRequest request)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return null;

        if (request.Rut != null) user.Rut = request.Rut;
        if (request.Nombre != null) user.Nombre = request.Nombre;
        if (request.ApellidoPaterno != null) user.ApellidoPaterno = request.ApellidoPaterno;
        if (request.ApellidoMaterno != null) user.ApellidoMaterno = request.ApellidoMaterno;
        if (request.Cargo != null) user.Cargo = request.Cargo;
        if (request.Email != null) user.Email = request.Email;
        if (request.Password != null)
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

        await _context.SaveChangesAsync();
        return MapDto(user);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null) return false;
        _context.Users.Remove(user);
        await _context.SaveChangesAsync();
        return true;
    }

    private static UserDto MapDto(User u) => new()
    {
        Id = u.Id,
        Rut = u.Rut,
        Nombre = u.Nombre,
        ApellidoPaterno = u.ApellidoPaterno,
        ApellidoMaterno = u.ApellidoMaterno,
        Cargo = u.Cargo,
        Email = u.Email,
        CreatedAt = u.CreatedAt
    };
}
