using Ado.Api.DTOs.Results;

namespace Ado.Api.Services.Interfaces;

public interface IResultService
{
    Task<List<ResultDto>> GetAllAsync();
    Task<ResultDetailDto?> GetByIdAsync(Guid id);
    Task<List<ResultDto>> GetByPatientAsync(Guid patientId);
    Task<ResultDto> CreateAsync(CreateResultRequest request);
    Task<ResultDto?> CompleteAsync(Guid id);
    Task<bool> DeleteAsync(Guid id);
    Task<List<AnswerDto>> GetAnswersAsync(Guid resultId);
    Task SaveAnswersAsync(List<SaveAnswerRequest> requests);
}
