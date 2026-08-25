using System.ComponentModel.DataAnnotations;

namespace Ado.Api.Models;

public class Question
{
    public Guid Id { get; set; }

    [MaxLength(20)]
    public string Code { get; set; } = string.Empty;

    [Required, MaxLength(500)]
    public string Title { get; set; } = string.Empty;

    [MaxLength(21)]
    public string CodeTitle { get; set; } = string.Empty;

    public string? Description { get; set; }

    public ICollection<QuestionOption> Options { get; set; } = new List<QuestionOption>();
    public ICollection<ModuleQuestion> ModuleQuestions { get; set; } = new List<ModuleQuestion>();
    public ICollection<Answer> Answers { get; set; } = new List<Answer>();

    public static string ComputeCodeTitle(string code, string title)
    {
        var first = string.IsNullOrEmpty(title) ? string.Empty : title[..1];
        return $"{code}{first}";
    }
}
