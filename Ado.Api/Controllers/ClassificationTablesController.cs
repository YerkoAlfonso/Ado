using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Ado.Api.DTOs.ClassificationTables;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Controllers;

[ApiController]
[Route("api/classification-tables")]
[Authorize(Roles = "Administrador")]
public class ClassificationTablesController : ControllerBase
{
    private readonly IClassificationTableService _service;

    public ClassificationTablesController(IClassificationTableService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _service.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var table = await _service.GetByIdAsync(id);
        if (table == null) return NotFound();
        return Ok(table);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateClassificationTableRequest request)
    {
        var table = await _service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = table.Id }, table);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateClassificationTableRequest request)
    {
        var table = await _service.UpdateAsync(id, request);
        if (table == null) return NotFound();
        return Ok(table);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await _service.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
