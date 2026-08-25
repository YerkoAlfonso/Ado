using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Ado.Api.DTOs.Tests;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Administrador")]
public class TestsController : ControllerBase
{
    private readonly ITestService _testService;

    public TestsController(ITestService testService) => _testService = testService;

    // ── Tests ──

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _testService.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var test = await _testService.GetByIdAsync(id);
        if (test == null) return NotFound();
        return Ok(test);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTestRequest request)
    {
        var test = await _testService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = test.Id }, test);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTestRequest request)
    {
        var test = await _testService.UpdateAsync(id, request);
        if (test == null) return NotFound();
        return Ok(test);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await _testService.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Modules ──

    [HttpPost("{testId}/modules")]
    public async Task<IActionResult> CreateModule(Guid testId, [FromBody] CreateModuleRequest request)
    {
        var module = await _testService.CreateModuleAsync(testId, request);
        return Ok(module);
    }

    [HttpPut("modules/{id}")]
    public async Task<IActionResult> UpdateModule(Guid id, [FromBody] UpdateModuleRequest request)
    {
        var module = await _testService.UpdateModuleAsync(id, request);
        if (module == null) return NotFound();
        return Ok(module);
    }

    [HttpDelete("modules/{id}")]
    public async Task<IActionResult> DeleteModule(Guid id)
    {
        var deleted = await _testService.DeleteModuleAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Question Bank ──

    [HttpGet("questions/bank")]
    public async Task<IActionResult> GetAllQuestions() => Ok(await _testService.GetAllQuestionsAsync());

    [HttpGet("questions/bank/{id}")]
    public async Task<IActionResult> GetQuestionById(Guid id)
    {
        var question = await _testService.GetQuestionByIdAsync(id);
        if (question == null) return NotFound();
        return Ok(question);
    }

    [HttpPost("questions/bank")]
    public async Task<IActionResult> CreateQuestion([FromBody] CreateQuestionRequest request)
    {
        var question = await _testService.CreateQuestionAsync(request);
        return CreatedAtAction(nameof(GetQuestionById), new { id = question.Id }, question);
    }

    [HttpPut("questions/bank/{id}")]
    public async Task<IActionResult> UpdateQuestion(Guid id, [FromBody] UpdateQuestionRequest request)
    {
        var question = await _testService.UpdateQuestionAsync(id, request);
        if (question == null) return NotFound();
        return Ok(question);
    }

    [HttpDelete("questions/bank/{id}")]
    public async Task<IActionResult> DeleteQuestion(Guid id)
    {
        var deleted = await _testService.DeleteQuestionAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Assign questions to module ──

    [HttpPost("modules/{moduleId}/assign-questions")]
    public async Task<IActionResult> AssignQuestions(Guid moduleId, [FromBody] AssignQuestionsToModuleRequest request)
    {
        var module = await _testService.AssignQuestionsToModuleAsync(moduleId, request);
        if (module == null) return NotFound();
        return Ok(module);
    }

    [HttpDelete("modules/{moduleId}/questions/{questionId}")]
    public async Task<IActionResult> RemoveQuestion(Guid moduleId, Guid questionId)
    {
        var removed = await _testService.RemoveQuestionFromModuleAsync(moduleId, questionId);
        if (!removed) return NotFound();
        return NoContent();
    }
}
