using Ado.Api.DTOs.Tests;

namespace Ado.Api.Services.Interfaces;

public interface ITestService
{
    // Tests
    Task<List<TestListItem>> GetAllAsync();
    Task<TestDto?> GetByIdAsync(Guid id);
    Task<TestListItem> CreateAsync(CreateTestRequest request);
    Task<TestListItem?> UpdateAsync(Guid id, UpdateTestRequest request);
    Task<bool> DeleteAsync(Guid id);
    Task<ModuleDto> CreateModuleAsync(Guid testId, CreateModuleRequest request);
    Task<ModuleDto?> UpdateModuleAsync(Guid id, UpdateModuleRequest request);
    Task<bool> DeleteModuleAsync(Guid id);

    // Question bank
    Task<List<TestQuestionBankItem>> GetAllQuestionsAsync();
    Task<TestQuestionBankItem?> GetQuestionByIdAsync(Guid id);
    Task<TestQuestionBankItem> CreateQuestionAsync(CreateQuestionRequest request);
    Task<TestQuestionBankItem?> UpdateQuestionAsync(Guid id, UpdateQuestionRequest request);
    Task<bool> DeleteQuestionAsync(Guid id);

    // Assign questions to module
    Task<ModuleDto?> AssignQuestionsToModuleAsync(Guid moduleId, AssignQuestionsToModuleRequest request);
    Task<bool> RemoveQuestionFromModuleAsync(Guid moduleId, Guid questionId);
}
