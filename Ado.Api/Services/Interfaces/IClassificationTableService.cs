using Ado.Api.DTOs.ClassificationTables;

namespace Ado.Api.Services.Interfaces;

public interface IClassificationTableService
{
    Task<List<ClassificationTableDto>> GetAllAsync();
    Task<ClassificationTableDto?> GetByIdAsync(Guid id);
    Task<ClassificationTableDto> CreateAsync(CreateClassificationTableRequest request);
    Task<ClassificationTableDto?> UpdateAsync(Guid id, UpdateClassificationTableRequest request);
    Task<bool> DeleteAsync(Guid id);
}
