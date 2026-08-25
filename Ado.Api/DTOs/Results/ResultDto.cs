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
    public bool InformeEnviado { get; set; }
    public string? Clasificacion { get; set; }
}

public class ResultDetailDto
{
    public Guid Id { get; set; }
    public Guid PatientId { get; set; }
    public string PatientName { get; set; } = string.Empty;
    public string PatientRut { get; set; } = string.Empty;
    public DateTime? PatientBirthDate { get; set; }
    public string? PatientSexo { get; set; }
    public Guid TestId { get; set; }
    public string TestName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Status { get; set; } = string.Empty;
    public Guid? EvaluatorId { get; set; }
    public string? EvaluatorName { get; set; }
    public string? Colegio { get; set; }
    public string? Diagnostico { get; set; }
    public string? DescripcionResultados { get; set; }
    public string? Clasificacion { get; set; }
    public string? RecomendacionTO { get; set; }
    public string? RecomendacionPsicologo { get; set; }
    public string? ResumenAnamnesis { get; set; }
    public bool InformeEnviado { get; set; }
    public List<ModuleScoreDto> ModuleScores { get; set; } = new();
    public List<AnswerDto> Answers { get; set; } = new();
    public List<FirmaDto> Firmas { get; set; } = new();
}

public class FirmaDto
{
    public Guid Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Cargo { get; set; }
    public string? TextoExtra { get; set; }
    public string? ImagenBase64 { get; set; }
    public int Orden { get; set; }
}

public class ModuleScoreDto
{
    public Guid ModuleId { get; set; }
    public string ModuleName { get; set; } = string.Empty;
    public int Total { get; set; }
    public int Count { get; set; }
    public double Average { get; set; }
    public List<ValueDistributionDto> ValueDistribution { get; set; } = new();
}

public class ValueDistributionDto
{
    public int Value { get; set; }
    public int Count { get; set; }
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
    public string? ReportText { get; set; }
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

public class SaveDiagnosticoRequest
{
    public string? Diagnostico { get; set; }
    public string? Clasificacion { get; set; }
}

public class SaveDescripcionResultadosRequest
{
    public string? DescripcionResultados { get; set; }
}

public class SaveRecomendacionesRequest
{
    public string? RecomendacionTO { get; set; }
    public string? RecomendacionPsicologo { get; set; }
}

public class SaveResumenAnamnesisRequest
{
    public string ResumenAnamnesis { get; set; } = string.Empty;
}

public class SaveInformeEnviadoRequest
{
    public bool InformeEnviado { get; set; }
}

public class SaveFirmaRequest
{
    public Guid? Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Cargo { get; set; }
    public string? TextoExtra { get; set; }
    public string? ImagenBase64 { get; set; }
    public int Orden { get; set; }
}
