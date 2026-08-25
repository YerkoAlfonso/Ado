using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Ado.Api.Models;

[Table("ReportTexts")]
public class ReportText
{
    public Guid Id { get; set; }

    [MaxLength(22)]
    public string Code { get; set; } = string.Empty;

    public int Value { get; set; }

    public string Text { get; set; } = string.Empty;
}
