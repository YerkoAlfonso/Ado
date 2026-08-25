using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.Anamnesis;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class AnamnesisService : IAnamnesisService
{
    private readonly AppDbContext _context;

    public AnamnesisService(AppDbContext context)
    {
        _context = context;
    }

    // ───────── Templates ─────────

    public async Task<List<AnamnesisTemplateListItem>> GetAllTemplatesAsync() =>
        await _context.AnamnesisTemplates
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new AnamnesisTemplateListItem
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                CreatedAt = t.CreatedAt,
                QuestionCount = t.TemplateQuestions.Count
            })
            .ToListAsync();

    public async Task<AnamnesisTemplateDto?> GetTemplateByIdAsync(Guid id)
    {
        var template = await _context.AnamnesisTemplates
            .Include(t => t.Modules.OrderBy(m => m.Order))
            .Include(t => t.TemplateQuestions.OrderBy(j => j.Order))
                .ThenInclude(j => j.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (template == null) return null;

        var questions = template.TemplateQuestions
            .Select(j => MapQuestion(j))
            .ToList();

        var modules = template.Modules
            .Select(m => new AnamnesisModuleDto
            {
                Id = m.Id,
                AnamnesisTemplateId = m.AnamnesisTemplateId,
                Name = m.Name,
                Description = m.Description,
                Order = m.Order,
                Questions = questions.Where(q => q.ModuleId == m.Id).ToList()
            })
            .ToList();

        return new AnamnesisTemplateDto
        {
            Id = template.Id,
            Name = template.Name,
            Description = template.Description,
            CreatedAt = template.CreatedAt,
            Modules = modules,
            Questions = questions.Where(q => q.ModuleId == null).ToList()
        };
    }

    private static AnamnesisTemplateQuestionDto MapQuestion(AnamnesisTemplateQuestion j) =>
        new()
        {
            Id = j.Id,
            QuestionId = j.QuestionId,
            ModuleId = j.ModuleId,
            Label = j.Question.Label,
            Description = j.Question.Description,
            Type = j.Question.Type,
            Order = j.Order,
            Options = j.Question.Options.OrderBy(o => o.Order)
                .Select(o => new AnamnesisQuestionOptionDto
                {
                    Id = o.Id,
                    Value = o.Value,
                    Label = o.Label,
                    Order = o.Order
                }).ToList()
        };

    public async Task<AnamnesisTemplateListItem> CreateTemplateAsync(CreateAnamnesisTemplateRequest request)
    {
        var template = new AnamnesisTemplate
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            CreatedAt = DateTime.UtcNow
        };
        _context.AnamnesisTemplates.Add(template);
        await _context.SaveChangesAsync();
        return new AnamnesisTemplateListItem
        {
            Id = template.Id,
            Name = template.Name,
            Description = template.Description,
            CreatedAt = template.CreatedAt,
            QuestionCount = 0
        };
    }

    public async Task<AnamnesisTemplateListItem?> UpdateTemplateAsync(Guid id, UpdateAnamnesisTemplateRequest request)
    {
        var template = await _context.AnamnesisTemplates.FindAsync(id);
        if (template == null) return null;

        if (request.Name != null) template.Name = request.Name;
        if (request.Description != null) template.Description = request.Description;

        await _context.SaveChangesAsync();
        return new AnamnesisTemplateListItem
        {
            Id = template.Id,
            Name = template.Name,
            Description = template.Description,
            CreatedAt = template.CreatedAt,
            QuestionCount = await _context.AnamnesisTemplateQuestions.CountAsync(j => j.TemplateId == id)
        };
    }

    public async Task<bool> DeleteTemplateAsync(Guid id)
    {
        var template = await _context.AnamnesisTemplates.FindAsync(id);
        if (template == null) return false;
        _context.AnamnesisTemplates.Remove(template);
        await _context.SaveChangesAsync();
        return true;
    }

    // ───────── Question Bank ─────────

    public async Task<List<AnamnesisQuestionBankItem>> GetAllQuestionsAsync() =>
        await _context.AnamnesisQuestions
            .Include(q => q.Options)
            .Include(q => q.TemplateQuestions)
                .ThenInclude(j => j.Template)
            .OrderBy(q => q.Label)
            .Select(q => new AnamnesisQuestionBankItem
            {
                Id = q.Id,
                Label = q.Label,
                Description = q.Description,
                Type = q.Type,
                Options = q.Options.OrderBy(o => o.Order).Select(o => new AnamnesisQuestionOptionDto
                {
                    Id = o.Id,
                    Value = o.Value,
                    Label = o.Label,
                    Order = o.Order
                }).ToList(),
                Templates = q.TemplateQuestions.Select(j => new AnamnesisQuestionTemplateRef
                {
                    TemplateId = j.TemplateId,
                    TemplateName = j.Template.Name,
                    Order = j.Order
                }).ToList()
            })
            .ToListAsync();

    public async Task<AnamnesisQuestionBankItem?> GetQuestionByIdAsync(Guid id) =>
        await _context.AnamnesisQuestions
            .Include(q => q.Options)
            .Include(q => q.TemplateQuestions)
                .ThenInclude(j => j.Template)
            .Select(q => new AnamnesisQuestionBankItem
            {
                Id = q.Id,
                Label = q.Label,
                Description = q.Description,
                Type = q.Type,
                Options = q.Options.OrderBy(o => o.Order).Select(o => new AnamnesisQuestionOptionDto
                {
                    Id = o.Id,
                    Value = o.Value,
                    Label = o.Label,
                    Order = o.Order
                }).ToList(),
                Templates = q.TemplateQuestions.Select(j => new AnamnesisQuestionTemplateRef
                {
                    TemplateId = j.TemplateId,
                    TemplateName = j.Template.Name,
                    Order = j.Order
                }).ToList()
            })
            .FirstOrDefaultAsync(q => q.Id == id);

    public async Task<AnamnesisQuestionBankItem> CreateQuestionAsync(CreateAnamnesisQuestionRequest request)
    {
        var question = new AnamnesisQuestion
        {
            Id = Guid.NewGuid(),
            Label = request.Label,
            Description = request.Description,
            Type = request.Type
        };
        _context.AnamnesisQuestions.Add(question);

        foreach (var opt in request.Options)
        {
            _context.AnamnesisQuestionOptions.Add(new AnamnesisQuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = question.Id,
                Value = opt.Value,
                Label = opt.Label
            });
        }

        await _context.SaveChangesAsync();

        var options = await _context.AnamnesisQuestionOptions
            .Where(o => o.QuestionId == question.Id)
            .ToListAsync();

        return new AnamnesisQuestionBankItem
        {
            Id = question.Id,
            Label = question.Label,
            Description = question.Description,
            Type = question.Type,
            Options = options.OrderBy(o => o.Order).Select(o => new AnamnesisQuestionOptionDto
            {
                Id = o.Id,
                Value = o.Value,
                Label = o.Label,
                Order = o.Order
            }).ToList(),
            Templates = new()
        };
    }

    public async Task<AnamnesisQuestionBankItem?> UpdateQuestionAsync(Guid id, UpdateAnamnesisQuestionRequest request)
    {
        var question = await _context.AnamnesisQuestions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == id);
        if (question == null) return null;

        if (request.Label != null) question.Label = request.Label;
        if (request.Description != null) question.Description = request.Description;
        if (request.Type != null) question.Type = request.Type;

        if (request.Options != null)
        {
            _context.AnamnesisQuestionOptions.RemoveRange(question.Options);
            foreach (var opt in request.Options)
            {
                _context.AnamnesisQuestionOptions.Add(new AnamnesisQuestionOption
                {
                    Id = Guid.NewGuid(),
                    QuestionId = question.Id,
                    Value = opt.Value,
                    Label = opt.Label,
                    Order = opt.Order
                });
            }
        }

        await _context.SaveChangesAsync();

        var options = await _context.AnamnesisQuestionOptions
            .Where(o => o.QuestionId == question.Id)
            .ToListAsync();

        var templateRefs = await _context.AnamnesisTemplateQuestions
            .Where(j => j.QuestionId == id)
            .Include(j => j.Template)
            .Select(j => new AnamnesisQuestionTemplateRef
            {
                TemplateId = j.TemplateId,
                TemplateName = j.Template.Name,
                Order = j.Order
            })
            .ToListAsync();

        return new AnamnesisQuestionBankItem
        {
            Id = question.Id,
            Label = question.Label,
            Description = question.Description,
            Type = question.Type,
            Options = options.OrderBy(o => o.Order).Select(o => new AnamnesisQuestionOptionDto
            {
                Id = o.Id,
                Value = o.Value,
                Label = o.Label,
                Order = o.Order
            }).ToList(),
            Templates = templateRefs
        };
    }

    public async Task<bool> DeleteQuestionAsync(Guid id)
    {
        var question = await _context.AnamnesisQuestions.FindAsync(id);
        if (question == null) return false;
        _context.AnamnesisQuestions.Remove(question);
        await _context.SaveChangesAsync();
        return true;
    }

    // ───────── Assign questions to template ─────────

    public async Task<AnamnesisTemplateDto?> AssignQuestionsToTemplateAsync(Guid templateId, AssignQuestionsRequest request)
    {
        var template = await _context.AnamnesisTemplates.FindAsync(templateId);
        if (template == null) return null;

        foreach (var item in request.Questions)
        {
            var existing = await _context.AnamnesisTemplateQuestions
                .FirstOrDefaultAsync(j => j.TemplateId == templateId && j.QuestionId == item.QuestionId);
            if (existing == null)
            {
                _context.AnamnesisTemplateQuestions.Add(new AnamnesisTemplateQuestion
                {
                    Id = Guid.NewGuid(),
                    TemplateId = templateId,
                    QuestionId = item.QuestionId,
                    Order = item.Order
                });
            }
            else
            {
                existing.Order = item.Order;
            }
        }

        await _context.SaveChangesAsync();
        return await GetTemplateByIdAsync(templateId);
    }

    public async Task<bool> RemoveQuestionFromTemplateAsync(Guid templateId, Guid questionId)
    {
        var junction = await _context.AnamnesisTemplateQuestions
            .FirstOrDefaultAsync(j => j.TemplateId == templateId && j.QuestionId == questionId);
        if (junction == null) return false;
        _context.AnamnesisTemplateQuestions.Remove(junction);
        await _context.SaveChangesAsync();
        return true;
    }

    // ───────── Modules ─────────

    public async Task<AnamnesisModuleDto> CreateModuleAsync(Guid templateId, CreateAnamnesisModuleRequest request)
    {
        var order = await _context.AnamnesisModules
            .Where(m => m.AnamnesisTemplateId == templateId)
            .Select(m => (int?)m.Order)
            .MaxAsync() ?? 0;

        var module = new AnamnesisModule
        {
            Id = Guid.NewGuid(),
            AnamnesisTemplateId = templateId,
            Name = request.Name,
            Description = request.Description,
            Order = order + 1
        };
        _context.AnamnesisModules.Add(module);
        await _context.SaveChangesAsync();

        return new AnamnesisModuleDto
        {
            Id = module.Id,
            AnamnesisTemplateId = module.AnamnesisTemplateId,
            Name = module.Name,
            Description = module.Description,
            Order = module.Order,
            Questions = new()
        };
    }

    public async Task<AnamnesisModuleDto?> UpdateModuleAsync(Guid moduleId, UpdateAnamnesisModuleRequest request)
    {
        var module = await _context.AnamnesisModules.FindAsync(moduleId);
        if (module == null) return null;

        if (request.Name != null) module.Name = request.Name;
        if (request.Description != null) module.Description = request.Description;

        await _context.SaveChangesAsync();

        return new AnamnesisModuleDto
        {
            Id = module.Id,
            AnamnesisTemplateId = module.AnamnesisTemplateId,
            Name = module.Name,
            Description = module.Description,
            Order = module.Order,
            Questions = new()
        };
    }

    public async Task<bool> DeleteModuleAsync(Guid moduleId)
    {
        var module = await _context.AnamnesisModules.FindAsync(moduleId);
        if (module == null) return false;
        _context.AnamnesisModules.Remove(module);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<AnamnesisTemplateDto?> AssignQuestionsToModuleAsync(Guid moduleId, AssignQuestionsToModuleRequest request)
    {
        var module = await _context.AnamnesisModules.FindAsync(moduleId);
        if (module == null) return null;

        foreach (var questionId in request.QuestionIds)
        {
            var junction = await _context.AnamnesisTemplateQuestions
                .FirstOrDefaultAsync(j => j.TemplateId == module.AnamnesisTemplateId && j.QuestionId == questionId);
            if (junction == null) continue;
            junction.ModuleId = moduleId;
        }

        await _context.SaveChangesAsync();
        return await GetTemplateByIdAsync(module.AnamnesisTemplateId);
    }

    public async Task<AnamnesisTemplateDto?> RemoveQuestionFromModuleAsync(Guid moduleId, Guid questionId)
    {
        var module = await _context.AnamnesisModules.FindAsync(moduleId);
        if (module == null) return null;

        var junction = await _context.AnamnesisTemplateQuestions
            .FirstOrDefaultAsync(j => j.TemplateId == module.AnamnesisTemplateId && j.QuestionId == questionId);
        if (junction == null) return null;

        junction.ModuleId = null;
        await _context.SaveChangesAsync();
        return await GetTemplateByIdAsync(module.AnamnesisTemplateId);
    }

    // ───────── Records ─────────

    public async Task<List<AnamnesisRecordSummaryDto>> GetAllRecordSummariesAsync() =>
        await _context.AnamnesisRecords
            .Select(r => new AnamnesisRecordSummaryDto
            {
                Id = r.Id,
                PatientId = r.PatientId,
                TemplateId = r.TemplateId,
                CreatedAt = r.CreatedAt
            })
            .ToListAsync();

    public async Task<AnamnesisRecordDto?> UpdateRecordAnswersAsync(Guid id, UpdateRecordAnswersRequest request)
    {
        var record = await _context.AnamnesisRecords
            .Include(r => r.Answers)
            .FirstOrDefaultAsync(r => r.Id == id);
        if (record == null) return null;

        foreach (var ans in request.Answers)
        {
            var existingAnswer = record.Answers
                .FirstOrDefault(a => a.QuestionId == ans.QuestionId);
            if (existingAnswer != null)
                existingAnswer.Value = ans.Value;
            else
                record.Answers.Add(new AnamnesisAnswer
                {
                    Id = Guid.NewGuid(),
                    RecordId = record.Id,
                    QuestionId = ans.QuestionId,
                    Value = ans.Value
                });
        }
        record.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return await GetRecordByPatientAsync(record.PatientId) ?? null!;
    }

    public async Task<AnamnesisRecordDto?> GetRecordByPatientAsync(Guid patientId)
    {
        var record = await _context.AnamnesisRecords
            .Include(r => r.Patient)
            .Include(r => r.Template)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
            .FirstOrDefaultAsync(r => r.PatientId == patientId);

        if (record == null) return null;

        return new AnamnesisRecordDto
        {
            Id = record.Id,
            PatientId = record.PatientId,
            PatientName = record.Patient.Name,
            TemplateId = record.TemplateId,
            TemplateName = record.Template.Name,
            CreatedAt = record.CreatedAt,
            UpdatedAt = record.UpdatedAt,
            Answers = record.Answers.Select(a => new AnamnesisAnswerDto
            {
                Id = a.Id,
                QuestionId = a.QuestionId,
                QuestionLabel = a.Question.Label,
                QuestionType = a.Question.Type,
                Value = a.Value
            }).ToList()
        };
    }

    public async Task<AnamnesisRecordDto> SaveRecordAsync(SaveAnamnesisRecordRequest request)
    {
        var existing = await _context.AnamnesisRecords
            .Include(r => r.Answers)
            .FirstOrDefaultAsync(r => r.PatientId == request.PatientId);

        if (existing != null)
        {
            foreach (var ans in request.Answers)
            {
                var existingAnswer = existing.Answers
                    .FirstOrDefault(a => a.QuestionId == ans.QuestionId);
                if (existingAnswer != null)
                    existingAnswer.Value = ans.Value;
                else
                    existing.Answers.Add(new AnamnesisAnswer
                    {
                        Id = Guid.NewGuid(),
                        RecordId = existing.Id,
                        QuestionId = ans.QuestionId,
                        Value = ans.Value
                    });
            }
            existing.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return await GetRecordByPatientAsync(request.PatientId) ?? null!;
        }
        else
        {
            var record = new AnamnesisRecord
            {
                Id = Guid.NewGuid(),
                PatientId = request.PatientId,
                TemplateId = request.TemplateId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _context.AnamnesisRecords.Add(record);

            foreach (var ans in request.Answers)
            {
                _context.AnamnesisAnswers.Add(new AnamnesisAnswer
                {
                    Id = Guid.NewGuid(),
                    RecordId = record.Id,
                    QuestionId = ans.QuestionId,
                    Value = ans.Value
                });
            }

            await _context.SaveChangesAsync();
            return await GetRecordByPatientAsync(request.PatientId) ?? null!;
        }
    }

    public async Task<bool> DeleteRecordAsync(Guid id)
    {
        var record = await _context.AnamnesisRecords.FindAsync(id);
        if (record == null) return false;
        _context.AnamnesisRecords.Remove(record);
        await _context.SaveChangesAsync();
        return true;
    }
}
