using Ado.Api.DTOs.Patients;

namespace Ado.Api.Services.Interfaces;

public interface IPatientService
{
    Task<List<PatientDto>> GetAllAsync();
    Task<PatientDto?> GetByIdAsync(Guid id);
    Task<PatientDto> CreateAsync(CreatePatientRequest request);
    Task<PatientDto?> UpdateAsync(Guid id, UpdatePatientRequest request);
    Task<bool> DeleteAsync(Guid id);
}
