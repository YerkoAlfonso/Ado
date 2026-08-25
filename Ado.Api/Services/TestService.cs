using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.Tests;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class TestService : ITestService
{
    private readonly AppDbContext _context;

    public TestService(AppDbContext context) => _context = context;

    // ───────── Tests ─────────

    public async Task<List<TestListItem>> GetAllAsync() =>
        await _context.Tests
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TestListItem
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                CreatedAt = t.CreatedAt,
                ModuleCount = t.Modules.Count,
                ClassificationTableId = t.ClassificationTableId,
                ClassificationTableName = t.ClassificationTable != null ? t.ClassificationTable.Name : null
            })
            .ToListAsync();

    public async Task<TestDto?> GetByIdAsync(Guid id) =>
        await _context.Tests
            .Include(t => t.Modules.OrderBy(m => m.Order))
                .ThenInclude(m => m.ModuleQuestions.OrderBy(j => j.Order))
                    .ThenInclude(j => j.Question)
                        .ThenInclude(q => q.Options)
            .Select(t => new TestDto
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                CreatedAt = t.CreatedAt,
                ClassificationTableId = t.ClassificationTableId,
                ClassificationTableName = t.ClassificationTable != null ? t.ClassificationTable.Name : null,
                Modules = t.Modules.Select(m => new ModuleDto
                {
                    Id = m.Id,
                    TestId = m.TestId,
                    Name = m.Name,
                    Description = m.Description,
                    Order = m.Order,
                    Questions = m.ModuleQuestions.Select(j => new ModuleQuestionDto
                    {
                        Id = j.Id,
                        QuestionId = j.QuestionId,
                        Code = j.Question.Code,
                        Title = j.Question.Title,
                        Description = j.Question.Description,
                        Order = j.Order,
                        Options = j.Question.Options.Select(o => new OptionDto
                        {
                            Id = o.Id,
                            Value = o.Value,
                            Label = o.Label
                        }).ToList()
                    }).ToList()
                }).ToList()
            })
            .FirstOrDefaultAsync(t => t.Id == id);

    public async Task<TestListItem> CreateAsync(CreateTestRequest request)
    {
        var test = new Test
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            ClassificationTableId = request.ClassificationTableId,
            CreatedAt = DateTime.UtcNow
        };
        _context.Tests.Add(test);
        await _context.SaveChangesAsync();
        return new TestListItem
        {
            Id = test.Id,
            Name = test.Name,
            Description = test.Description,
            CreatedAt = test.CreatedAt,
            ModuleCount = 0,
            ClassificationTableId = test.ClassificationTableId,
            ClassificationTableName = test.ClassificationTable != null ? test.ClassificationTable.Name : null
        };
    }

    public async Task<TestListItem?> UpdateAsync(Guid id, UpdateTestRequest request)
    {
        var test = await _context.Tests.FindAsync(id);
        if (test == null) return null;

        if (request.Name != null) test.Name = request.Name;
        if (request.Description != null) test.Description = request.Description;
        test.ClassificationTableId = request.ClassificationTableId;

        await _context.SaveChangesAsync();

        var tableName = test.ClassificationTableId.HasValue
            ? await _context.ClassificationTables
                .Where(t => t.Id == test.ClassificationTableId)
                .Select(t => t.Name)
                .FirstOrDefaultAsync()
            : null;

        return new TestListItem
        {
            Id = test.Id,
            Name = test.Name,
            Description = test.Description,
            CreatedAt = test.CreatedAt,
            ModuleCount = await _context.Modules.CountAsync(m => m.TestId == id),
            ClassificationTableId = test.ClassificationTableId,
            ClassificationTableName = tableName
        };
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var test = await _context.Tests.FindAsync(id);
        if (test == null) return false;
        _context.Tests.Remove(test);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<ModuleDto> CreateModuleAsync(Guid testId, CreateModuleRequest request)
    {
        var module = new Module
        {
            Id = Guid.NewGuid(),
            TestId = testId,
            Name = request.Name,
            Description = request.Description,
            Order = request.Order
        };
        _context.Modules.Add(module);
        await _context.SaveChangesAsync();
        return new ModuleDto
        {
            Id = module.Id,
            TestId = module.TestId,
            Name = module.Name,
            Description = module.Description,
            Order = module.Order
        };
    }

    public async Task<ModuleDto?> UpdateModuleAsync(Guid id, UpdateModuleRequest request)
    {
        var module = await _context.Modules.FindAsync(id);
        if (module == null) return null;

        if (request.Name != null) module.Name = request.Name;
        if (request.Description != null) module.Description = request.Description;
        if (request.Order.HasValue) module.Order = request.Order.Value;

        await _context.SaveChangesAsync();
        return new ModuleDto
        {
            Id = module.Id,
            TestId = module.TestId,
            Name = module.Name,
            Description = module.Description,
            Order = module.Order
        };
    }

    public async Task<bool> DeleteModuleAsync(Guid id)
    {
        var module = await _context.Modules.FindAsync(id);
        if (module == null) return false;
        _context.Modules.Remove(module);
        await _context.SaveChangesAsync();
        return true;
    }

    // ───────── Question Bank ─────────

    public async Task<List<TestQuestionBankItem>> GetAllQuestionsAsync() =>
        await _context.Questions
            .Include(q => q.Options)
            .Include(q => q.ModuleQuestions)
                .ThenInclude(j => j.Module)
                    .ThenInclude(m => m.Test)
            .OrderBy(q => q.Code)
            .Select(q => new TestQuestionBankItem
            {
                Id = q.Id,
                Code = q.Code,
                Title = q.Title,
                Description = q.Description,
                Options = q.Options.Select(o => new OptionDto
                {
                    Id = o.Id,
                    Value = o.Value,
                    Label = o.Label
                }).ToList(),
                Modules = q.ModuleQuestions.Select(j => new TestQuestionModuleRef
                {
                    ModuleId = j.ModuleId,
                    ModuleName = j.Module.Name,
                    TestName = j.Module.Test.Name,
                    Order = j.Order
                }).ToList()
            })
            .ToListAsync();

    public async Task<TestQuestionBankItem?> GetQuestionByIdAsync(Guid id) =>
        await _context.Questions
            .Include(q => q.Options)
            .Include(q => q.ModuleQuestions)
                .ThenInclude(j => j.Module)
                    .ThenInclude(m => m.Test)
            .Select(q => new TestQuestionBankItem
            {
                Id = q.Id,
                Code = q.Code,
                Title = q.Title,
                Description = q.Description,
                Options = q.Options.Select(o => new OptionDto
                {
                    Id = o.Id,
                    Value = o.Value,
                    Label = o.Label
                }).ToList(),
                Modules = q.ModuleQuestions.Select(j => new TestQuestionModuleRef
                {
                    ModuleId = j.ModuleId,
                    ModuleName = j.Module.Name,
                    TestName = j.Module.Test.Name,
                    Order = j.Order
                }).ToList()
            })
            .FirstOrDefaultAsync(q => q.Id == id);

    public async Task<TestQuestionBankItem> CreateQuestionAsync(CreateQuestionRequest request)
    {
        var question = new Question
        {
            Id = Guid.NewGuid(),
            Code = request.Code,
            Title = request.Title,
            CodeTitle = Question.ComputeCodeTitle(request.Code, request.Title),
            Description = request.Description
        };
        _context.Questions.Add(question);

        foreach (var opt in request.Options)
        {
            _context.QuestionOptions.Add(new QuestionOption
            {
                Id = Guid.NewGuid(),
                QuestionId = question.Id,
                Value = opt.Value,
                Label = opt.Label
            });
        }

        await _context.SaveChangesAsync();

        var options = await _context.QuestionOptions
            .Where(o => o.QuestionId == question.Id)
            .ToListAsync();

        return new TestQuestionBankItem
        {
            Id = question.Id,
            Code = question.Code,
            Title = question.Title,
            Description = question.Description,
            Options = options.Select(o => new OptionDto
            {
                Id = o.Id,
                Value = o.Value,
                Label = o.Label
            }).ToList(),
            Modules = new()
        };
    }

    public async Task<TestQuestionBankItem?> UpdateQuestionAsync(Guid id, UpdateQuestionRequest request)
    {
        var question = await _context.Questions
            .Include(q => q.Options)
            .FirstOrDefaultAsync(q => q.Id == id);
        if (question == null) return null;

        if (request.Code != null) question.Code = request.Code;
        if (request.Title != null) question.Title = request.Title;
        if (request.Description != null) question.Description = request.Description;
        question.CodeTitle = Question.ComputeCodeTitle(question.Code, question.Title);

        if (request.Options != null)
        {
            _context.QuestionOptions.RemoveRange(question.Options);
            foreach (var opt in request.Options)
            {
                _context.QuestionOptions.Add(new QuestionOption
                {
                    Id = Guid.NewGuid(),
                    QuestionId = question.Id,
                    Value = opt.Value,
                    Label = opt.Label
                });
            }
        }

        await _context.SaveChangesAsync();

        var options = await _context.QuestionOptions
            .Where(o => o.QuestionId == question.Id)
            .ToListAsync();

        var moduleRefs = await _context.ModuleQuestions
            .Where(j => j.QuestionId == id)
            .Include(j => j.Module).ThenInclude(m => m.Test)
            .Select(j => new TestQuestionModuleRef
            {
                ModuleId = j.ModuleId,
                ModuleName = j.Module.Name,
                TestName = j.Module.Test.Name,
                Order = j.Order
            })
            .ToListAsync();

        return new TestQuestionBankItem
        {
            Id = question.Id,
            Code = question.Code,
            Title = question.Title,
            Description = question.Description,
            Options = options.Select(o => new OptionDto
            {
                Id = o.Id,
                Value = o.Value,
                Label = o.Label
            }).ToList(),
            Modules = moduleRefs
        };
    }

    public async Task<bool> DeleteQuestionAsync(Guid id)
    {
        var question = await _context.Questions.FindAsync(id);
        if (question == null) return false;
        _context.Questions.Remove(question);
        await _context.SaveChangesAsync();
        return true;
    }

    // ───────── Assign questions to module ─────────

    public async Task<ModuleDto?> AssignQuestionsToModuleAsync(Guid moduleId, AssignQuestionsToModuleRequest request)
    {
        var module = await _context.Modules.FindAsync(moduleId);
        if (module == null) return null;

        foreach (var item in request.Questions)
        {
            var existing = await _context.ModuleQuestions
                .FirstOrDefaultAsync(j => j.ModuleId == moduleId && j.QuestionId == item.QuestionId);
            if (existing == null)
            {
                _context.ModuleQuestions.Add(new ModuleQuestion
                {
                    Id = Guid.NewGuid(),
                    ModuleId = moduleId,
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
        return await GetModuleByIdAsync(moduleId);
    }

    public async Task<bool> RemoveQuestionFromModuleAsync(Guid moduleId, Guid questionId)
    {
        var junction = await _context.ModuleQuestions
            .FirstOrDefaultAsync(j => j.ModuleId == moduleId && j.QuestionId == questionId);
        if (junction == null) return false;
        _context.ModuleQuestions.Remove(junction);
        await _context.SaveChangesAsync();
        return true;
    }

    private async Task<ModuleDto?> GetModuleByIdAsync(Guid moduleId) =>
        await _context.Modules
            .Include(m => m.ModuleQuestions.OrderBy(j => j.Order))
                .ThenInclude(j => j.Question)
                    .ThenInclude(q => q.Options)
            .Select(m => new ModuleDto
            {
                Id = m.Id,
                TestId = m.TestId,
                Name = m.Name,
                Description = m.Description,
                Order = m.Order,
                Questions = m.ModuleQuestions.Select(j => new ModuleQuestionDto
                {
                    Id = j.Id,
                    QuestionId = j.QuestionId,
                    Code = j.Question.Code,
                    Title = j.Question.Title,
                    Description = j.Question.Description,
                    Order = j.Order,
                    Options = j.Question.Options.Select(o => new OptionDto
                    {
                        Id = o.Id,
                        Value = o.Value,
                        Label = o.Label
                    }).ToList()
                }).ToList()
            })
            .FirstOrDefaultAsync(m => m.Id == moduleId);
}
