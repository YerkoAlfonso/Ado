using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Ado.Api.DTOs.Anamnesis;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Controllers;

[ApiController]
[Route("api/anamnesis")]
[Authorize]
public class AnamnesisController : ControllerBase
{
    private readonly IAnamnesisService _anamnesisService;

    public AnamnesisController(IAnamnesisService anamnesisService) => _anamnesisService = anamnesisService;

    // ── Templates ──

    [HttpGet("templates")]
    public async Task<IActionResult> GetAllTemplates() => Ok(await _anamnesisService.GetAllTemplatesAsync());

    [HttpGet("templates/{id}")]
    public async Task<IActionResult> GetTemplateById(Guid id)
    {
        var template = await _anamnesisService.GetTemplateByIdAsync(id);
        if (template == null) return NotFound();
        return Ok(template);
    }

    [HttpPost("templates")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CreateTemplate([FromBody] CreateAnamnesisTemplateRequest request)
    {
        var template = await _anamnesisService.CreateTemplateAsync(request);
        return CreatedAtAction(nameof(GetTemplateById), new { id = template.Id }, template);
    }

    [HttpPut("templates/{id}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> UpdateTemplate(Guid id, [FromBody] UpdateAnamnesisTemplateRequest request)
    {
        var template = await _anamnesisService.UpdateTemplateAsync(id, request);
        if (template == null) return NotFound();
        return Ok(template);
    }

    [HttpDelete("templates/{id}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteTemplate(Guid id)
    {
        var deleted = await _anamnesisService.DeleteTemplateAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Question Bank ──

    [HttpGet("questions/bank")]
    public async Task<IActionResult> GetAllQuestions() => Ok(await _anamnesisService.GetAllQuestionsAsync());

    [HttpGet("questions/bank/{id}")]
    public async Task<IActionResult> GetQuestionById(Guid id)
    {
        var question = await _anamnesisService.GetQuestionByIdAsync(id);
        if (question == null) return NotFound();
        return Ok(question);
    }

    [HttpPost("questions/bank")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CreateQuestion([FromBody] CreateAnamnesisQuestionRequest request)
    {
        var question = await _anamnesisService.CreateQuestionAsync(request);
        return CreatedAtAction(nameof(GetQuestionById), new { id = question.Id }, question);
    }

    [HttpPut("questions/bank/{id}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> UpdateQuestion(Guid id, [FromBody] UpdateAnamnesisQuestionRequest request)
    {
        var question = await _anamnesisService.UpdateQuestionAsync(id, request);
        if (question == null) return NotFound();
        return Ok(question);
    }

    [HttpDelete("questions/bank/{id}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteQuestion(Guid id)
    {
        var deleted = await _anamnesisService.DeleteQuestionAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Assign questions to templates ──

    [HttpPost("templates/{templateId}/assign-questions")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> AssignQuestions(Guid templateId, [FromBody] AssignQuestionsRequest request)
    {
        var template = await _anamnesisService.AssignQuestionsToTemplateAsync(templateId, request);
        if (template == null) return NotFound();
        return Ok(template);
    }

    [HttpDelete("templates/{templateId}/questions/{questionId}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> RemoveQuestion(Guid templateId, Guid questionId)
    {
        var removed = await _anamnesisService.RemoveQuestionFromTemplateAsync(templateId, questionId);
        if (!removed) return NotFound();
        return NoContent();
    }

    // ── Modules ──

    [HttpPost("templates/{templateId}/modules")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> CreateModule(Guid templateId, [FromBody] CreateAnamnesisModuleRequest request)
    {
        var module = await _anamnesisService.CreateModuleAsync(templateId, request);
        return Ok(module);
    }

    [HttpPut("modules/{moduleId}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> UpdateModule(Guid moduleId, [FromBody] UpdateAnamnesisModuleRequest request)
    {
        var module = await _anamnesisService.UpdateModuleAsync(moduleId, request);
        if (module == null) return NotFound();
        return Ok(module);
    }

    [HttpDelete("modules/{moduleId}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteModule(Guid moduleId)
    {
        var deleted = await _anamnesisService.DeleteModuleAsync(moduleId);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpPut("modules/{moduleId}/questions")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> AssignQuestionsToModule(Guid moduleId, [FromBody] AssignQuestionsToModuleRequest request)
    {
        var template = await _anamnesisService.AssignQuestionsToModuleAsync(moduleId, request);
        if (template == null) return NotFound();
        return Ok(template);
    }

    [HttpDelete("modules/{moduleId}/questions/{questionId}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> RemoveQuestionFromModule(Guid moduleId, Guid questionId)
    {
        var template = await _anamnesisService.RemoveQuestionFromModuleAsync(moduleId, questionId);
        if (template == null) return NotFound();
        return Ok(template);
    }

    // ── Records ──

    [HttpGet("all-records")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> GetAllRecords() => Ok(await _anamnesisService.GetAllRecordSummariesAsync());

    [HttpPut("records/{id}/answers")]
    public async Task<IActionResult> UpdateRecordAnswers(Guid id, [FromBody] UpdateRecordAnswersRequest request)
    {
        var record = await _anamnesisService.UpdateRecordAnswersAsync(id, request);
        if (record == null) return NotFound();
        return Ok(record);
    }

    [HttpGet("by-patient/{patientId}")]
    public async Task<IActionResult> GetByPatient(Guid patientId)
    {
        var record = await _anamnesisService.GetRecordByPatientAsync(patientId);
        return Ok(record);
    }

    [HttpPost("records")]
    public async Task<IActionResult> SaveRecord([FromBody] SaveAnamnesisRecordRequest request)
    {
        var record = await _anamnesisService.SaveRecordAsync(request);
        return Ok(record);
    }

    [HttpDelete("records/{id}")]
    [Authorize(Roles = "Administrador")]
    public async Task<IActionResult> DeleteRecord(Guid id)
    {
        var deleted = await _anamnesisService.DeleteRecordAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
