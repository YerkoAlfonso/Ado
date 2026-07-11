using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.Patients;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class PatientService : IPatientService
{
    private readonly AppDbContext _context;

    public PatientService(AppDbContext context) => _context = context;

    public async Task<List<PatientDto>> GetAllAsync() =>
        await _context.Patients
            .Include(p => p.Region)
            .Include(p => p.Comuna)
            .OrderByDescending(p => p.CreatedAt)
            .Select(p => MapDto(p))
            .ToListAsync();

    public async Task<PatientDto?> GetByIdAsync(Guid id)
    {
        var patient = await _context.Patients
            .Include(p => p.Region)
            .Include(p => p.Comuna)
            .FirstOrDefaultAsync(p => p.Id == id);
        return patient == null ? null : MapDto(patient);
    }

    public async Task<PatientDto> CreateAsync(CreatePatientRequest request)
    {
        var patient = new Patient
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Sexo = request.Sexo,
            Email1 = request.Email1,
            Email2 = request.Email2,
            Rut = request.Rut,
            Phone = request.Phone,
            BirthDate = request.BirthDate,
            Notes = request.Notes,
            RegionId = request.RegionId,
            ComunaId = request.ComunaId,
            RequiereApoderado = request.RequiereApoderado,
            ApoderadoNombre = request.ApoderadoNombre,
            ApoderadoRut = request.ApoderadoRut,
            ApoderadoTelefono = request.ApoderadoTelefono,
            ApoderadoEmail = request.ApoderadoEmail,
            ApoderadoParentesco = request.ApoderadoParentesco,
            CreatedAt = DateTime.UtcNow
        };
        _context.Patients.Add(patient);
        await _context.SaveChangesAsync();
        return MapDto(patient);
    }

    public async Task<PatientDto?> UpdateAsync(Guid id, UpdatePatientRequest request)
    {
        var patient = await _context.Patients
            .Include(p => p.Region)
            .Include(p => p.Comuna)
            .FirstOrDefaultAsync(p => p.Id == id);
        if (patient == null) return null;

        if (request.Name != null) patient.Name = request.Name;
        if (request.Sexo != null) patient.Sexo = request.Sexo;
        if (request.Email1 != null) patient.Email1 = request.Email1;
        if (request.Email2 != null) patient.Email2 = request.Email2;
        if (request.Rut != null) patient.Rut = request.Rut;
        if (request.Phone != null) patient.Phone = request.Phone;
        if (request.BirthDate != null) patient.BirthDate = request.BirthDate;
        if (request.Notes != null) patient.Notes = request.Notes;
        if (request.RegionId != null) patient.RegionId = request.RegionId;
        if (request.ComunaId != null) patient.ComunaId = request.ComunaId;
        if (request.RequiereApoderado != null) patient.RequiereApoderado = request.RequiereApoderado.Value;
        if (request.ApoderadoNombre != null) patient.ApoderadoNombre = request.ApoderadoNombre;
        if (request.ApoderadoRut != null) patient.ApoderadoRut = request.ApoderadoRut;
        if (request.ApoderadoTelefono != null) patient.ApoderadoTelefono = request.ApoderadoTelefono;
        if (request.ApoderadoEmail != null) patient.ApoderadoEmail = request.ApoderadoEmail;
        if (request.ApoderadoParentesco != null) patient.ApoderadoParentesco = request.ApoderadoParentesco;

        await _context.SaveChangesAsync();
        return MapDto(patient);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var patient = await _context.Patients.FindAsync(id);
        if (patient == null) return false;
        _context.Patients.Remove(patient);
        await _context.SaveChangesAsync();
        return true;
    }

    private static PatientDto MapDto(Patient p) => new()
    {
        Id = p.Id,
        Name = p.Name,
        Sexo = p.Sexo,
        Email1 = p.Email1,
        Email2 = p.Email2,
        Rut = p.Rut,
        Phone = p.Phone,
        BirthDate = p.BirthDate,
        Notes = p.Notes,
        CreatedAt = p.CreatedAt,
        RegionId = p.RegionId,
        RegionName = p.Region != null ? p.Region.Name : null,
        ComunaId = p.ComunaId,
        ComunaName = p.Comuna != null ? p.Comuna.Name : null,
        RequiereApoderado = p.RequiereApoderado,
        ApoderadoNombre = p.ApoderadoNombre,
        ApoderadoRut = p.ApoderadoRut,
        ApoderadoTelefono = p.ApoderadoTelefono,
        ApoderadoEmail = p.ApoderadoEmail,
        ApoderadoParentesco = p.ApoderadoParentesco
    };
}
