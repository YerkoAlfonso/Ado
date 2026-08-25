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
    Task<ResultDetailDto?> SaveDiagnosticoAsync(Guid id, SaveDiagnosticoRequest request);
    Task SaveDescripcionResultadosAsync(Guid id, SaveDescripcionResultadosRequest request);
    Task<ResultDetailDto?> SaveRecomendacionesAsync(Guid id, SaveRecomendacionesRequest request);
    Task<List<FirmaDto>> GetFirmasAsync(Guid resultId);
    Task<List<FirmaDto>> SaveFirmasAsync(Guid resultId, List<SaveFirmaRequest> firmas);
    Task SaveResumenAnamnesisAsync(Guid id, string resumen);
    Task SaveInformeEnviadoAsync(Guid id, bool informeEnviado);
}
