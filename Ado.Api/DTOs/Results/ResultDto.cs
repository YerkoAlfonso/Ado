namespace Ado.Api.DTOs.Results;

public class ResultDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public Guid TestId { get; set; }
    public string TestName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? EvaluatorId { get; set; }
    public string? EvaluatorName { get; set; }
    public string? Colegio { get; set; }
}

public class ResultDetailDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string PatientRut { get; set; } = string.Empty;
    public Guid TestId { get; set; }
    public string TestName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? EvaluatorId { get; set; }
    public string? EvaluatorName { get; set; }
    public string? Colegio { get; set; }
    public List<ModuleScoreDto> ModuleScores { get; set; } = new();
    public List<AnswerDto> Answers { get; set; } = new();
}

public class ModuleScoreDto
{
    public Guid ModuleId { get; set; }
    public string ModuleName { get; set; } = string.Empty;
    public int Total { get; set; }
    public int Count { get; set; }
    public double Average { get; set; }
}

public class AnswerDto
{
    public Guid Id { get; set; }
    public Guid QuestionId { get; set; }
    public Guid ModuleId { get; set; }
    public string ModuleName { get; set; } = string.Empty;
    public string QuestionCode { get; set; } = string.Empty;
    public string QuestionTitle { get; set; } = string.Empty;
    public int Value { get; set; }
    public string ValueLabel { get; set; } = string.Empty;
}

public class CreateResultRequest
{
    public Guid PatientId { get; set; }
    public Guid TestId { get; set; }
    public Guid? EvaluatorId { get; set; }
    public string? Colegio { get; set; }
    public DateTime? Date { get; set; }
}

public class SaveAnswerRequest
{
    public Guid TestResultId { get; set; }
    public Guid QuestionId { get; set; }
    public int Value { get; set; }
}

public class SaveAnswersBatchRequest
{
    public List<SaveAnswerRequest> Answers { get; set; } = new();
}
