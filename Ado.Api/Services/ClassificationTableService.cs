using Microsoft.EntityFrameworkCore;
using Ado.Api.Data;
using Ado.Api.DTOs.ClassificationTables;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Services;

public class ClassificationTableService : IClassificationTableService
{
    private readonly AppDbContext _context;

    public ClassificationTableService(AppDbContext context) => _context = context;

    public async Task<List<ClassificationTableDto>> GetAllAsync() =>
        await _context.ClassificationTables
            .Include(t => t.Ranges)
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new ClassificationTableDto
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                CreatedAt = t.CreatedAt,
                TestCount = t.Tests.Count,
                Ranges = t.Ranges.OrderBy(r => r.Order).Select(r => new ClassificationRangeDto
                {
                    Id = r.Id,
                    Label = r.Label,
                    MinScore = r.MinScore,
                    MaxScore = r.MaxScore,
                    Order = r.Order
                }).ToList()
            })
            .ToListAsync();

    public async Task<ClassificationTableDto?> GetByIdAsync(Guid id) =>
        await _context.ClassificationTables
            .Include(t => t.Ranges)
            .Select(t => new ClassificationTableDto
            {
                Id = t.Id,
                Name = t.Name,
                Description = t.Description,
                CreatedAt = t.CreatedAt,
                TestCount = t.Tests.Count,
                Ranges = t.Ranges.OrderBy(r => r.Order).Select(r => new ClassificationRangeDto
                {
                    Id = r.Id,
                    Label = r.Label,
                    MinScore = r.MinScore,
                    MaxScore = r.MaxScore,
                    Order = r.Order
                }).ToList()
            })
            .FirstOrDefaultAsync(t => t.Id == id);

    public async Task<ClassificationTableDto> CreateAsync(CreateClassificationTableRequest request)
    {
        var table = new ClassificationTable
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            CreatedAt = DateTime.UtcNow
        };
        _context.ClassificationTables.Add(table);

        foreach (var range in request.Ranges.OrderBy(r => r.Order))
        {
            _context.ClassificationRanges.Add(new ClassificationRange
            {
                Id = Guid.NewGuid(),
                ClassificationTableId = table.Id,
                Label = range.Label,
                MinScore = range.MinScore,
                MaxScore = range.MaxScore,
                Order = range.Order
            });
        }

        await _context.SaveChangesAsync();
        return (await GetByIdAsync(table.Id))!;
    }

    public async Task<ClassificationTableDto?> UpdateAsync(Guid id, UpdateClassificationTableRequest request)
    {
        var table = await _context.ClassificationTables
            .Include(t => t.Ranges)
            .FirstOrDefaultAsync(t => t.Id == id);
        if (table == null) return null;

        if (request.Name != null) table.Name = request.Name;
        if (request.Description != null) table.Description = request.Description;

        if (request.Ranges != null)
        {
            _context.ClassificationRanges.RemoveRange(table.Ranges);
            foreach (var range in request.Ranges.OrderBy(r => r.Order))
            {
                _context.ClassificationRanges.Add(new ClassificationRange
                {
                    Id = Guid.NewGuid(),
                    ClassificationTableId = table.Id,
                    Label = range.Label,
                    MinScore = range.MinScore,
                    MaxScore = range.MaxScore,
                    Order = range.Order
                });
            }
        }

        await _context.SaveChangesAsync();
        return await GetByIdAsync(id);
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var table = await _context.ClassificationTables.FindAsync(id);
        if (table == null) return false;
        _context.ClassificationTables.Remove(table);
        await _context.SaveChangesAsync();
        return true;
    }
}
