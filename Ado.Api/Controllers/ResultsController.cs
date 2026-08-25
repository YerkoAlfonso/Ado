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
    private readonly IIAService _iaService;
    private readonly IPdfService _pdfService;

    public ResultsController(IResultService resultService, IIAService iaService, IPdfService pdfService)
    {
        _resultService = resultService;
        _iaService = iaService;
        _pdfService = pdfService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() => Ok(await _resultService.GetAllAsync());

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var result = await _resultService.GetByIdAsync(id);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> GetPdf(Guid id)
    {
        var result = await _resultService.GetByIdAsync(id);
        if (result == null) return NotFound();

        var bytes = _pdfService.GenerateInforme(result);
        var fileName = $"informe-{result.PatientName.Replace(' ', '_')}.pdf";
        return File(bytes, "application/pdf", fileName);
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

    [HttpPut("{id}/diagnostico")]
    public async Task<IActionResult> SaveDiagnostico(Guid id, [FromBody] SaveDiagnosticoRequest request)
    {
        var result = await _resultService.SaveDiagnosticoAsync(id, request);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPut("{id}/descripcion-resultados")]
    public async Task<IActionResult> SaveDescripcionResultados(Guid id, [FromBody] SaveDescripcionResultadosRequest request)
    {
        await _resultService.SaveDescripcionResultadosAsync(id, request);
        return Ok();
    }

    [HttpPut("{id}/recomendaciones")]
    public async Task<IActionResult> SaveRecomendaciones(Guid id, [FromBody] SaveRecomendacionesRequest request)
    {
        var result = await _resultService.SaveRecomendacionesAsync(id, request);
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpGet("{id}/firmas")]
    public async Task<IActionResult> GetFirmas(Guid id)
        => Ok(await _resultService.GetFirmasAsync(id));

    [HttpPut("{id}/resumen-anamnesis")]
    public async Task<IActionResult> SaveResumenAnamnesis(Guid id, [FromBody] SaveResumenAnamnesisRequest request)
    {
        await _resultService.SaveResumenAnamnesisAsync(id, request.ResumenAnamnesis);
        return Ok();
    }

    [HttpPut("{id}/firmas")]
    public async Task<IActionResult> SaveFirmas(Guid id, [FromBody] List<SaveFirmaRequest> firmas)
        => Ok(await _resultService.SaveFirmasAsync(id, firmas));

    [HttpPut("{id}/informe-enviado")]
    public async Task<IActionResult> SaveInformeEnviado(Guid id, [FromBody] SaveInformeEnviadoRequest request)
    {
        await _resultService.SaveInformeEnviadoAsync(id, request.InformeEnviado);
        return Ok();
    }

    [HttpPost("{id}/generar-antecedentes")]
    public async Task<IActionResult> GenerarAntecedentes(Guid id)
    {
        var result = await _resultService.GetByIdAsync(id);
        if (result == null) return NotFound();

        try
        {
            var resumen = await _iaService.GenerateAntecedentesAsync(result.PatientId, testResultId: id);
            if (string.IsNullOrWhiteSpace(resumen))
                return StatusCode(500, new { error = "La IA no devolvió antecedentes." });
            return Ok(new { resumenAnamnesis = resumen });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "No se pudo generar los antecedentes con IA. Verifica el servicio o inténtalo de nuevo. " + ex.Message });
        }
    }

    [HttpPost("{id}/generar-diagnostico")]
    public async Task<IActionResult> GenerarDiagnostico(Guid id)
    {
        try
        {
            var diagnostico = await _iaService.GenerateTestDiagnosticoAsync(id);
            if (string.IsNullOrWhiteSpace(diagnostico))
                return StatusCode(500, new { error = "La IA no devolvió un diagnóstico." });
            return Ok(new { Diagnostico = diagnostico });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "No se pudo generar el diagnóstico con IA. Verifica el servicio o inténtalo de nuevo. " + ex.Message });
        }
    }
}
