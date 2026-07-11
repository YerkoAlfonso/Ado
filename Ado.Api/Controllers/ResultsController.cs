using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Ado.Api.DTOs.Results;
using Ado.Api.Services.Interfaces;

namespace Ado.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ResultsController : ControllerBase
{
    private readonly IResultService _resultService;

    public ResultsController(IResultService resultService) => _resultService = resultService;

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _resultService.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _resultService.GetByIdAsync(id);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpGet("by-patient/{patientId}")]
    public async Task<IActionResult> GetByPatient(Guid patientId)
        => Ok(await _resultService.GetByPatientAsync(patientId));

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateResultRequest request)
    {
        var result = await _resultService.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}/complete")]
    public async Task<IActionResult> Complete(Guid id)
    {
        var result = await _resultService.CompleteAsync(id);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var deleted = await _resultService.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }

    [HttpGet("{resultId}/answers")]
    public async Task<IActionResult> GetAnswers(Guid resultId)
        => Ok(await _resultService.GetAnswersAsync(resultId));

    [HttpPost("answers")]
    public async Task<IActionResult> SaveAnswers([FromBody] SaveAnswersBatchRequest request)
    {
        await _resultService.SaveAnswersAsync(request.Answers);
        return Ok();
    }
}
