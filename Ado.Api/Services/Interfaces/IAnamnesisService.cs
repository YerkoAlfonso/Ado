using Ado.Api.DTOs.Anamnesis;

namespace Ado.Api.Services.Interfaces;

public interface IAnamnesisService
{
    // Templates
    Task<List<AnamnesisTemplateListItem>> GetAllTemplatesAsync();
    Task<AnamnesisTemplateDto?> GetTemplateByIdAsync(Guid id);
    Task<AnamnesisTemplateListItem> CreateTemplateAsync(CreateAnamnesisTemplateRequest request);
    Task<AnamnesisTemplateListItem?> UpdateTemplateAsync(Guid id, UpdateAnamnesisTemplateRequest request);
    Task<bool> DeleteTemplateAsync(Guid id);

    // Question bank
    Task<List<AnamnesisQuestionBankItem>> GetAllQuestionsAsync();
    Task<AnamnesisQuestionBankItem?> GetQuestionByIdAsync(Guid id);
    Task<AnamnesisQuestionBankItem> CreateQuestionAsync(CreateAnamnesisQuestionRequest request);
    Task<AnamnesisQuestionBankItem?> UpdateQuestionAsync(Guid id, UpdateAnamnesisQuestionRequest request);
    Task<bool> DeleteQuestionAsync(Guid id);

    // Assign questions to templates
    Task<AnamnesisTemplateDto?> AssignQuestionsToTemplateAsync(Guid templateId, AssignQuestionsRequest request);
    Task<bool> RemoveQuestionFromTemplateAsync(Guid templateId, Guid questionId);

    // Modules
    Task<AnamnesisModuleDto> CreateModuleAsync(Guid templateId, CreateAnamnesisModuleRequest request);
    Task<AnamnesisModuleDto?> UpdateModuleAsync(Guid moduleId, UpdateAnamnesisModuleRequest request);
    Task<bool> DeleteModuleAsync(Guid moduleId);
    Task<AnamnesisTemplateDto?> AssignQuestionsToModuleAsync(Guid moduleId, AssignQuestionsToModuleRequest request);
    Task<AnamnesisTemplateDto?> RemoveQuestionFromModuleAsync(Guid moduleId, Guid questionId);

    // Records
    Task<List<AnamnesisRecordSummaryDto>> GetAllRecordSummariesAsync();
    Task<AnamnesisRecordDto?> GetRecordByPatientAsync(Guid patientId);
    Task<AnamnesisRecordDto> SaveRecordAsync(SaveAnamnesisRecordRequest request);
    Task<AnamnesisRecordDto?> UpdateRecordAnswersAsync(Guid id, UpdateRecordAnswersRequest request);
    Task<bool> DeleteRecordAsync(Guid id);
}
