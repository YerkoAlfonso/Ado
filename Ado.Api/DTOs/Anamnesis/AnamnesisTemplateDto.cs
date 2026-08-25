namespace Ado.Api.DTOs.Anamnesis;

public class AnamnesisTemplateDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<AnamnesisModuleDto> Modules { get; set; } = new();
    public List<AnamnesisTemplateQuestionDto> Questions { get; set; } = new();
}

public class AnamnesisModuleDto
{
    public Guid Id { get; set; }
    public Guid AnamnesisTemplateId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public int Order { get; set; }
    public List<AnamnesisTemplateQuestionDto> Questions { get; set; } = new();
}

public class AnamnesisTemplateListItem
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public int QuestionCount { get; set; }
}

public class AnamnesisTemplateQuestionDto
{
    public Guid Id { get; set; }
    public Guid QuestionId { get; set; }
    public Guid? ModuleId { get; set; }
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Type { get; set; } = "text";
    public int Order { get; set; }
    public List<AnamnesisQuestionOptionDto> Options { get; set; } = new();
}

public class AnamnesisQuestionOptionDto
{
    public Guid Id { get; set; }
    public string Value { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class AnamnesisQuestionBankItem
{
    public Guid Id { get; set; }
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Type { get; set; } = "text";
    public List<AnamnesisQuestionOptionDto> Options { get; set; } = new();
    public List<AnamnesisQuestionTemplateRef> Templates { get; set; } = new();
}

public class AnamnesisQuestionTemplateRef
{
    public Guid TemplateId { get; set; }
    public string TemplateName { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class CreateAnamnesisTemplateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdateAnamnesisTemplateRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
}

public class CreateAnamnesisQuestionRequest
{
    public string Label { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Type { get; set; } = "text";
    public List<CreateAnamnesisQuestionOptionRequest> Options { get; set; } = new();
}

public class CreateAnamnesisQuestionOptionRequest
{
    public string Value { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public int Order { get; set; }
}

public class UpdateAnamnesisQuestionRequest
{
    public string? Label { get; set; }
    public string? Description { get; set; }
    public string? Type { get; set; }
    public List<CreateAnamnesisQuestionOptionRequest>? Options { get; set; }
}

public class AssignQuestionsRequest
{
    public List<AssignQuestionItem> Questions { get; set; } = new();
}

public class AssignQuestionItem
{
    public Guid QuestionId { get; set; }
    public int Order { get; set; }
}

public class CreateAnamnesisModuleRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdateAnamnesisModuleRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
}

public class AssignQuestionsToModuleRequest
{
    public List<Guid> QuestionIds { get; set; } = new();
}

public class AnamnesisRecordDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public Guid TemplateId { get; set; }
    public string TemplateName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public List<AnamnesisAnswerDto> Answers { get; set; } = new();
}

public class AnamnesisAnswerDto
{
    public Guid Id { get; set; }
    public Guid QuestionId { get; set; }
    public string QuestionLabel { get; set; } = string.Empty;
    public string QuestionType { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}

public class SaveAnamnesisRecordRequest
{
    public Guid PatientId { get; set; }
    public Guid TemplateId { get; set; }
    public List<SaveAnamnesisAnswerRequest> Answers { get; set; } = new();
}

public class SaveAnamnesisAnswerRequest
{
    public Guid QuestionId { get; set; }
    public string Value { get; set; } = string.Empty;
}

public class AnamnesisRecordSummaryDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public Guid TemplateId { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class UpdateRecordAnswersRequest
{
    public List<SaveAnamnesisAnswerRequest> Answers { get; set; } = new();
}
