namespace Ado.Api.DTOs.ClassificationTables;

public class ClassificationTableDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime CreatedAt { get; set; }
    public int TestCount { get; set; }
    public List<ClassificationRangeDto> Ranges { get; set; } = new();
}

public class ClassificationRangeDto
{
    public Guid Id { get; set; }
    public string Label { get; set; } = string.Empty;
    public int MinScore { get; set; }
    public int? MaxScore { get; set; }
    public int Order { get; set; }
}

public class CreateClassificationTableRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<CreateClassificationRangeRequest> Ranges { get; set; } = new();
}

public class CreateClassificationRangeRequest
{
    public string Label { get; set; } = string.Empty;
    public int MinScore { get; set; }
    public int? MaxScore { get; set; }
    public int Order { get; set; }
}

public class UpdateClassificationTableRequest
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public List<CreateClassificationRangeRequest>? Ranges { get; set; }
}
