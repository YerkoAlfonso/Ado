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
                Colegio = r.Colegio
            })
            .ToListAsync();

    public async Task<ResultDetailDto?> GetByIdAsync(Guid id)
    {
        var result = await _context.TestResults
            .Include(r => r.Patient)
            .Include(r => r.Test)
            .Include(r => r.Evaluator)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (result == null) return null;

        var modules = await _context.Modules
            .Where(m => m.TestId == result.TestId)
            .Include(m => m.ModuleQuestions)
            .ToListAsync();

        var moduleScores = modules.Select(m =>
        {
            var questionIds = m.ModuleQuestions.Select(j => j.QuestionId).ToHashSet();
            var moduleAnswers = result.Answers
                .Where(a => questionIds.Contains(a.QuestionId))
                .ToList();
            var total = moduleAnswers.Sum(a => a.Value);
            var count = moduleAnswers.Count;
            return new ModuleScoreDto
            {
                ModuleId = m.Id,
                ModuleName = m.Name,
                Total = total,
                Count = count,
                Average = count > 0 ? Math.Round((double)total / count, 1) : 0
            };
        }).ToList();

        return new ResultDetailDto
        {
            Id = result.Id,
            PatientId = result.PatientId,
            PatientName = result.Patient.Name,
            PatientRut = result.Patient.Rut ?? "",
            TestId = result.TestId,
            TestName = result.Test.Name,
            Date = result.Date,
            Status = result.Status,
            EvaluatorId = result.EvaluatorId,
            EvaluatorName = result.Evaluator != null ? result.Evaluator.Nombre + " " + result.Evaluator.ApellidoPaterno : null,
            Colegio = result.Colegio,
            ModuleScores = moduleScores,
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
                    ValueLabel = option?.Label ?? a.Value.ToString()
                };
            }).ToList()
        };
    }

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
                Colegio = r.Colegio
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
            .FirstOrDefaultAsync(r => r.Id == id);
        if (result == null) return null;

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
            Status = result.Status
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
                ValueLabel = option?.Label ?? a.Value.ToString()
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
}
