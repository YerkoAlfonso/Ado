using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.Results;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class ResultService : IResultService
{
    private readonly AppDbContext _context;

    public ResultService(AppDbContext context) => _context = context;

    private static int MapScore(int raw) => raw switch
    {
        3 => 2,
        8 => 0,
        _ => raw
    };

    private static string? ResolveClassification(ClassificationTable? table, int total)
    {
        if (table == null) return null;
        return table.Ranges
            .Where(r => total >= r.MinScore && (r.MaxScore == null || total <= r.MaxScore))
            .OrderBy(r => r.Order)
            .Select(r => r.Label)
            .FirstOrDefault();
    }

    private static string FormatCode(string code, string? notation)
    {
        var match = System.Text.RegularExpressions.Regex.Match(code, "^([A-Z]+)([0-9]+).*$");
        if (!match.Success) return code;
        return match.Groups[1].Value + notation + match.Groups[2].Value;
    }

    private static string? ResolveReportText(List<ReportText> reportTexts, string code, string? notation, int value, string patientName)
    {
        var formatted = FormatCode(code, notation);
        var rt = reportTexts.FirstOrDefault(r => r.Code == formatted && r.Value == value);
        if (rt == null) return null;
        return rt.Text.Replace("[%NOMBRE_EXAMINADO%]", patientName);
    }

    public async Task<List<ResultDto>> GetAllAsync() =>
        await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Evaluator)
            .OrderByDescending(r => r.Date)
            .Select(r => new ResultDto
            {
                Id = r.Id,
                PatientId = r.PatientId,
                PatientName = r.Patient.Name,
                TestId = r.TestId,
                TestName = r.Test.Name,
                Date = r.Date,
                Status = r.Status,
                EvaluatorId = r.EvaluatorId,
                EvaluatorName = r.Evaluator != null ? r.Evaluator.Nombre + " " + r.Evaluator.ApellidoPaterno : null,
                Colegio = r.Colegio,
                InformeEnviado = r.InformeEnviado
            })
            .ToListAsync();

    public async Task<ResultDetailDto?> GetByIdAsync(Guid id)
    {
        var result = await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Evaluator)
            .Include(r => r.Firmas)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(r => r.Id == id);

if (result == null) return null;

        var modules = await _context.Modules
            .Where(m => m.TestId == result.TestId)
            .OrderBy(m => m.Order)
            .Include(m => m.ModuleQuestions)
            .ToListAsync();

        var reportTexts = await _context.ReportTexts.ToListAsync();

        var moduleScores = modules.Select(m =>
        {
            var questionIds = m.ModuleQuestions.Select(j => j.QuestionId).ToHashSet();
            var moduleAnswers = result.Answers
                .Where(a => questionIds.Contains(a.QuestionId))
                .ToList();
            var total = moduleAnswers.Sum(a => MapScore(a.Value));
            var count = moduleAnswers.Count;
            var valueDistribution = moduleAnswers
                .GroupBy(a => MapScore(a.Value))
                .Select(g => new ValueDistributionDto { Value = g.Key, Count = g.Count() })
                .OrderBy(d => d.Value)
                .ToList();
            return new ModuleScoreDto
            {
                ModuleId = m.Id,
                ModuleName = m.Name,
                Total = total,
                Count = count,
                Average = count > 0 ? Math.Round((double)total / count, 1) : 0,
                ValueDistribution = valueDistribution
            };
        }).ToList();

        return new ResultDetailDto
        {
            Id = result.Id,
            PatientId = result.PatientId,
            PatientName = result.Patient.Name,
            PatientRut = result.Patient.Rut ?? "",
            PatientBirthDate = result.Patient.BirthDate,
            PatientSexo = result.Patient.Sexo,
            TestId = result.TestId,
            TestName = result.Test.Name,
            Date = result.Date,
            Status = result.Status,
            EvaluatorId = result.EvaluatorId,
            EvaluatorName = result.Evaluator != null ? result.Evaluator.Nombre + " " + result.Evaluator.ApellidoPaterno : null,
            Colegio = result.Colegio,
            InformeEnviado = result.InformeEnviado,
            Diagnostico = result.Diagnostico,
            DescripcionResultados = result.DescripcionResultados,
            Clasificacion = result.Clasificacion,
            RecomendacionTO = result.RecomendacionTO,
            RecomendacionPsicologo = result.RecomendacionPsicologo,
            ResumenAnamnesis = result.ResumenAnamnesis,
            ModuleScores = moduleScores,
            Firmas = result.Firmas.OrderBy(f => f.Orden).Select(MapFirmaDto).ToList(),
            Answers = result.Answers.Select(a =>
            {
                var option = a.Question.Options.FirstOrDefault(o => o.Value == a.Value);
                var questionModule = modules.FirstOrDefault(m => m.ModuleQuestions.Any(j => j.QuestionId == a.QuestionId));
                return new AnswerDto
                {
                    Id = a.Id,
                    QuestionId = a.QuestionId,
                    ModuleId = questionModule?.Id ?? Guid.Empty,
                    ModuleName = questionModule?.Name ?? "",
                    QuestionCode = a.Question.Code,
                    QuestionTitle = a.Question.Title,
                    Value = a.Value,
                    ValueLabel = option?.Label ?? a.Value.ToString(),
                    ReportText = ResolveReportText(reportTexts, a.Question.Code, result.Test.CodeNotation, a.Value, result.Patient.Name)
                };
            }).ToList()
        };
    }

    private static FirmaDto MapFirmaDto(Firma f) => new()
    {
        Id = f.Id,
        Nombre = f.Nombre,
        Cargo = f.Cargo,
        TextoExtra = f.TextoExtra,
        ImagenBase64 = f.ImagenBase64,
        Orden = f.Orden
    };

    public async Task<List<ResultDto>> GetByPatientAsync(Guid patientId) =>
        await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Evaluator)
            .Where(r => r.PatientId == patientId)
            .OrderByDescending(r => r.Date)
            .Select(r => new ResultDto
            {
                Id = r.Id,
                PatientId = r.PatientId,
                PatientName = r.Patient.Name,
                TestId = r.TestId,
                TestName = r.Test.Name,
                Date = r.Date,
                Status = r.Status,
                EvaluatorId = r.EvaluatorId,
                EvaluatorName = r.Evaluator != null ? r.Evaluator.Nombre + " " + r.Evaluator.ApellidoPaterno : null,
                Colegio = r.Colegio,
                InformeEnviado = r.InformeEnviado
            })
            .ToListAsync();

    public async Task<ResultDto> CreateAsync(CreateResultRequest request)
    {
        var result = new TestResult
        {
            Id = Guid.NewGuid(),
            PatientId = request.PatientId,
            TestId = request.TestId,
            EvaluatorId = request.EvaluatorId,
            Colegio = request.Colegio,
            Date = request.Date ?? DateTime.UtcNow,
            Status = "pending"
        };
        _context.TestResults.Add(result);
        await _context.SaveChangesAsync();

        var patient = await _context.Patients.FindAsync(request.PatientId);
        var test = await _context.Tests.FindAsync(request.TestId);

        return new ResultDto
        {
            Id = result.Id,
            PatientId = result.PatientId,
            PatientName = patient?.Name ?? "",
            TestId = result.TestId,
            TestName = test?.Name ?? "",
            Date = result.Date,
            Status = result.Status
        };
    }

    public async Task<ResultDto?> CompleteAsync(Guid id)
    {
        var result = await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Answers)
            .Include(r => r.Test).ThenInclude(t => t.ClassificationTable).ThenInclude(ct => ct!.Ranges)
            .Include(r => r.Test).ThenInclude(t => t.Modules).ThenInclude(m => m.ModuleQuestions)
            .FirstOrDefaultAsync(r => r.Id == id);
        if (result == null) return null;

        var totalGlobal = result.Test.Modules
            .SelectMany(m => m.ModuleQuestions)
            .Select(mq => result.Answers.FirstOrDefault(a => a.QuestionId == mq.QuestionId))
            .Where(a => a != null)
            .Sum(a => MapScore(a!.Value));

        result.Clasificacion = ResolveClassification(result.Test.ClassificationTable, totalGlobal);
        result.Status = "complete";
        await _context.SaveChangesAsync();

        return new ResultDto
        {
            Id = result.Id,
            PatientId = result.PatientId,
            PatientName = result.Patient.Name,
            TestId = result.TestId,
            TestName = result.Test.Name,
            Date = result.Date,
            Status = result.Status,
            Clasificacion = result.Clasificacion
        };
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var result = await _context.TestResults.FindAsync(id);
        if (result == null) return false;
        _context.TestResults.Remove(result);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<List<AnswerDto>> GetAnswersAsync(Guid resultId)
    {
        var result = await _context.TestResults
            .Include(r => r.Test)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(r => r.Id == resultId);

        if (result == null) return new();

        var modules = await _context.Modules
            .Where(m => m.TestId == result.TestId)
            .Include(m => m.ModuleQuestions)
            .ToListAsync();

        var reportTexts = await _context.ReportTexts.ToListAsync();

        return result.Answers.Select(a =>
        {
            var option = a.Question.Options.FirstOrDefault(o => o.Value == a.Value);
            var questionModule = modules.FirstOrDefault(m => m.ModuleQuestions.Any(j => j.QuestionId == a.QuestionId));
            return new AnswerDto
            {
                Id = a.Id,
                QuestionId = a.QuestionId,
                ModuleId = questionModule?.Id ?? Guid.Empty,
                ModuleName = questionModule?.Name ?? "",
                QuestionCode = a.Question.Code,
                QuestionTitle = a.Question.Title,
                Value = a.Value,
                ValueLabel = option?.Label ?? a.Value.ToString(),
                ReportText = ResolveReportText(reportTexts, a.Question.Code, result.Test.CodeNotation, a.Value, result.Patient.Name)
            };
        }).ToList();
    }

    public async Task SaveAnswersAsync(List<SaveAnswerRequest> requests)
    {
        foreach (var req in requests)
        {
            var existing = await _context.Answers
                .FirstOrDefaultAsync(a =>
                    a.TestResultId == req.TestResultId &&
                    a.QuestionId == req.QuestionId);

            if (existing != null)
            {
                existing.Value = req.Value;
            }
            else
            {
                _context.Answers.Add(new Answer
                {
                    Id = Guid.NewGuid(),
                    TestResultId = req.TestResultId,
                    QuestionId = req.QuestionId,
                    Value = req.Value
                });
            }
        }
        await _context.SaveChangesAsync();
    }

    public async Task<ResultDetailDto?> SaveDiagnosticoAsync(Guid id, SaveDiagnosticoRequest request)
    {
        var result = await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Evaluator)
            .Include(r => r.Firmas)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (result == null) return null;

result.Diagnostico = request.Diagnostico;
        result.Clasificacion = request.Clasificacion;
        await _context.SaveChangesAsync();

        var modules = await _context.Modules
            .Where(m => m.TestId == result.TestId)
            .OrderBy(m => m.Order)
            .Include(m => m.ModuleQuestions)
            .ToListAsync();

        var reportTexts = await _context.ReportTexts.ToListAsync();

        var moduleScores = modules.Select(m =>
        {
            var questionIds = m.ModuleQuestions.Select(j => j.QuestionId).ToHashSet();
            var moduleAnswers = result.Answers
                .Where(a => questionIds.Contains(a.QuestionId))
                .ToList();
            var total = moduleAnswers.Sum(a => MapScore(a.Value));
            var count = moduleAnswers.Count;
            var valueDistribution = moduleAnswers
                .GroupBy(a => MapScore(a.Value))
                .Select(g => new ValueDistributionDto { Value = g.Key, Count = g.Count() })
                .OrderBy(d => d.Value)
                .ToList();
            return new ModuleScoreDto
            {
                ModuleId = m.Id,
                ModuleName = m.Name,
                Total = total,
                Count = count,
                Average = count > 0 ? Math.Round((double)total / count, 1) : 0,
                ValueDistribution = valueDistribution
            };
        }).ToList();

        return new ResultDetailDto
        {
            Id = result.Id,
            PatientId = result.PatientId,
            PatientName = result.Patient.Name,
            PatientRut = result.Patient.Rut ?? "",
            PatientBirthDate = result.Patient.BirthDate,
            PatientSexo = result.Patient.Sexo,
            TestId = result.TestId,
            TestName = result.Test.Name,
            Date = result.Date,
            Status = result.Status,
            EvaluatorId = result.EvaluatorId,
            EvaluatorName = result.Evaluator != null ? result.Evaluator.Nombre + " " + result.Evaluator.ApellidoPaterno : null,
            Colegio = result.Colegio,
            InformeEnviado = result.InformeEnviado,
            Diagnostico = result.Diagnostico,
            DescripcionResultados = result.DescripcionResultados,
            Clasificacion = result.Clasificacion,
            RecomendacionTO = result.RecomendacionTO,
            RecomendacionPsicologo = result.RecomendacionPsicologo,
            ResumenAnamnesis = result.ResumenAnamnesis,
            ModuleScores = moduleScores,
            Firmas = result.Firmas.OrderBy(f => f.Orden).Select(MapFirmaDto).ToList(),
            Answers = result.Answers.Select(a =>
            {
                var option = a.Question.Options.FirstOrDefault(o => o.Value == a.Value);
                var questionModule = modules.FirstOrDefault(m => m.ModuleQuestions.Any(j => j.QuestionId == a.QuestionId));
                return new AnswerDto
                {
                    Id = a.Id,
                    QuestionId = a.QuestionId,
                    ModuleId = questionModule?.Id ?? Guid.Empty,
                    ModuleName = questionModule?.Name ?? "",
                    QuestionCode = a.Question.Code,
                    QuestionTitle = a.Question.Title,
                    Value = a.Value,
                    ValueLabel = option?.Label ?? a.Value.ToString(),
                    ReportText = ResolveReportText(reportTexts, a.Question.Code, result.Test.CodeNotation, a.Value, result.Patient.Name)
                };
            }).ToList()
        };
    }

    public async Task SaveDescripcionResultadosAsync(Guid id, SaveDescripcionResultadosRequest request)
    {
        var result = await _context.TestResults.FirstOrDefaultAsync(r => r.Id == id);
        if (result == null) return;

        result.DescripcionResultados = request.DescripcionResultados;
        await _context.SaveChangesAsync();
    }

    public async Task<ResultDetailDto?> SaveRecomendacionesAsync(Guid id, SaveRecomendacionesRequest request)
    {
        var result = await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Evaluator)
            .Include(r => r.Firmas)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (result == null) return null;

result.RecomendacionTO = request.RecomendacionTO;
        result.RecomendacionPsicologo = request.RecomendacionPsicologo;
        await _context.SaveChangesAsync();

        var modules = await _context.Modules
            .Where(m => m.TestId == result.TestId)
            .OrderBy(m => m.Order)
            .Include(m => m.ModuleQuestions)
            .ToListAsync();

        var reportTexts = await _context.ReportTexts.ToListAsync();

        var moduleScores = modules.Select(m =>
        {
            var questionIds = m.ModuleQuestions.Select(j => j.QuestionId).ToHashSet();
            var moduleAnswers = result.Answers
                .Where(a => questionIds.Contains(a.QuestionId))
                .ToList();
            var total = moduleAnswers.Sum(a => MapScore(a.Value));
            var count = moduleAnswers.Count;
            var valueDistribution = moduleAnswers
                .GroupBy(a => MapScore(a.Value))
                .Select(g => new ValueDistributionDto { Value = g.Key, Count = g.Count() })
                .OrderBy(d => d.Value)
                .ToList();
            return new ModuleScoreDto
            {
                ModuleId = m.Id,
                ModuleName = m.Name,
                Total = total,
                Count = count,
                Average = count > 0 ? Math.Round((double)total / count, 1) : 0,
                ValueDistribution = valueDistribution
            };
        }).ToList();

        return new ResultDetailDto
        {
            Id = result.Id,
            PatientId = result.PatientId,
            PatientName = result.Patient.Name,
            PatientRut = result.Patient.Rut ?? "",
            PatientBirthDate = result.Patient.BirthDate,
            PatientSexo = result.Patient.Sexo,
            TestId = result.TestId,
            TestName = result.Test.Name,
            Date = result.Date,
            Status = result.Status,
            EvaluatorId = result.EvaluatorId,
            EvaluatorName = result.Evaluator != null ? result.Evaluator.Nombre + " " + result.Evaluator.ApellidoPaterno : null,
            Colegio = result.Colegio,
            InformeEnviado = result.InformeEnviado,
            Diagnostico = result.Diagnostico,
            DescripcionResultados = result.DescripcionResultados,
            Clasificacion = result.Clasificacion,
            RecomendacionTO = result.RecomendacionTO,
            RecomendacionPsicologo = result.RecomendacionPsicologo,
            ResumenAnamnesis = result.ResumenAnamnesis,
            ModuleScores = moduleScores,
            Firmas = result.Firmas.OrderBy(f => f.Orden).Select(MapFirmaDto).ToList(),
            Answers = result.Answers.Select(a =>
            {
                var option = a.Question.Options.FirstOrDefault(o => o.Value == a.Value);
                var questionModule = modules.FirstOrDefault(m => m.ModuleQuestions.Any(j => j.QuestionId == a.QuestionId));
                return new AnswerDto
                {
                    Id = a.Id,
                    QuestionId = a.QuestionId,
                    ModuleId = questionModule?.Id ?? Guid.Empty,
                    ModuleName = questionModule?.Name ?? "",
                    QuestionCode = a.Question.Code,
                    QuestionTitle = a.Question.Title,
                    Value = a.Value,
                    ValueLabel = option?.Label ?? a.Value.ToString(),
                    ReportText = ResolveReportText(reportTexts, a.Question.Code, result.Test.CodeNotation, a.Value, result.Patient.Name)
                };
            }).ToList()
        };
    }

    public async Task<List<FirmaDto>> GetFirmasAsync(Guid resultId)
    {
        return await _context.Firmas
            .Where(f => f.TestResultId == resultId)
            .OrderBy(f => f.Orden)
            .Select(f => new FirmaDto
            {
                Id = f.Id,
                Nombre = f.Nombre,
                Cargo = f.Cargo,
                TextoExtra = f.TextoExtra,
                ImagenBase64 = f.ImagenBase64,
                Orden = f.Orden
            })
            .ToListAsync();
    }

    public async Task SaveResumenAnamnesisAsync(Guid id, string resumen)
    {
        var result = await _context.TestResults.FindAsync(id);
        if (result != null)
        {
            result.ResumenAnamnesis = resumen;
            await _context.SaveChangesAsync();
        }
    }

    public async Task<List<FirmaDto>> SaveFirmasAsync(Guid resultId, List<SaveFirmaRequest> firmas)
    {
        var existing = await _context.Firmas
            .Where(f => f.TestResultId == resultId)
            .ToListAsync();

        _context.Firmas.RemoveRange(existing);

        var nuevas = firmas.Select((f, i) => new Firma
        {
            Id = f.Id ?? Guid.NewGuid(),
            TestResultId = resultId,
            Nombre = f.Nombre,
            Cargo = f.Cargo,
            TextoExtra = f.TextoExtra,
            ImagenBase64 = f.ImagenBase64,
            Orden = i
        }).ToList();

        _context.Firmas.AddRange(nuevas);
        await _context.SaveChangesAsync();

        return nuevas.Select(f => new FirmaDto
        {
            Id = f.Id,
            Nombre = f.Nombre,
            Cargo = f.Cargo,
            TextoExtra = f.TextoExtra,
            ImagenBase64 = f.ImagenBase64,
            Orden = f.Orden
        }).ToList();
    }

    public async Task SaveInformeEnviadoAsync(Guid id, bool informeEnviado)
    {
        var result = await _context.TestResults.FindAsync(id);
        if (result != null)
        {
            result.InformeEnviado = informeEnviado;
            await _context.SaveChangesAsync();
        }
    }
}
