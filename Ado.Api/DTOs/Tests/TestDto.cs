namespace Ado.Api.DTOs.Tests;

public class TestDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public Guid? ClassificationTableId { get; set; }
    public string? ClassificationTableName { get; set; }
    public List<ModuleDto> Modules { get; set; } = new();
}

public class TestListItem
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public int ModuleCount { get; set; }
    public Guid? ClassificationTableId { get; set; }
    public string? ClassificationTableName { get; set; }
}

public class ModuleDto
{
    public Guid Id { get; set; }
    public Guid TestId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Order { get; set; }
    public List<ModuleQuestionDto> Questions { get; set; } = new();
}

public class ModuleQuestionDto
{
    public Guid Id { get; set; }
    public Guid QuestionId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Order { get; set; }
    public List<OptionDto> Options { get; set; } = new();
}

public class TestQuestionBankItem
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<OptionDto> Options { get; set; } = new();
    public List<TestQuestionModuleRef> Modules { get; set; } = new();
}

public class TestQuestionModuleRef
{
    public Guid ModuleId { get; set; }
    public string ModuleName { get; set; } = string.Empty;
    public string TestName { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class OptionDto
{
    public Guid Id { get; set; }
    public int Value { get; set; }
    public string Label { get; set; } = string.Empty;
}

public class CreateTestRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? ClassificationTableId { get; set; }
}

public class UpdateTestRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public Guid? ClassificationTableId { get; set; }
}

public class CreateModuleRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Order { get; set; }
}

public class UpdateModuleRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public int? Order { get; set; }
}

public class CreateQuestionRequest
{
    public string Code { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<CreateOptionRequest> Options { get; set; } = new();
}

public class CreateOptionRequest
{
    public int Value { get; set; }
    public string Label { get; set; } = string.Empty;
}

public class UpdateQuestionRequest
{
    public string? Code { get; set; }
    public string? Title { get; set; }
    public string? Description { get; set; }
    public List<CreateOptionRequest>? Options { get; set; }
}

public class AssignQuestionsToModuleRequest
{
    public List<AssignModuleQuestionItem> Questions { get; set; } = new();
}

public class AssignModuleQuestionItem
{
    public Guid QuestionId { get; set; }
    public int Order { get; set; }
}
