using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Ado.Api.Data;
using Ado.Api.Models;
using Ado.Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Ado.Api.Services;

public class IAService : IIAService
{
    private readonly HttpClient _httpClient;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<IAService> _logger;

    public IAService(HttpClient httpClient, IServiceScopeFactory scopeFactory, IConfiguration configuration, ILogger<IAService> logger)
    {
        _httpClient = httpClient;
        _scopeFactory = scopeFactory;
        _configuration = configuration;
        _logger = logger;

        var apiKey = _configuration["AI:ApiKey"] ?? "";
        if (!string.IsNullOrEmpty(apiKey))
        {
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        }
    }

    private string BaseUrl => (_configuration["AI:BaseUrl"] ?? "http://localhost:11434").TrimEnd('/');

    private string Provider => (_configuration["AI:Provider"] ?? "ollama").ToLowerInvariant();

    private string DefaultModel => _configuration["AI:Model"] ?? "gemma2:2b";

    private string GetEndpoint() =>
        Provider == "openrouter"
            ? $"{BaseUrl}/chat/completions"
            : $"{BaseUrl}/v1/chat/completions";

    public async Task<string> GenerateAntecedentesAsync(Guid patientId, CancellationToken ct = default, Guid? testResultId = null)
    {
        const string systemPrompt =
            "Eres un psicólogo clínico evaluador. Genera un RESUMEN DE ANAMNESIS detallado y estructurado " +
            "en español, usando lenguaje clínico formal (\"refiere\", \"menciona\", \"según lo referido\"). " +
            "Organiza la información bajo estos encabezados, en este orden exacto: " +
            "[Identificación] → [Propósito de la evaluación] → [Antecedentes médicos] → [Área cognitiva] → " +
            "[Área comunicativa] → [Habilidades motoras y perceptivas] → [Procesamiento sensorial] → " +
            "[Alimentación] → [Interacción social] → [Vida diaria] → [Escolaridad / Trabajo]. " +
             "En cada sección desarrolla con detalle usando la información disponible. " +
             "Incluye nombres, edades, diagnósticos, medicamentos y otros datos específicos cuando estén presentes en las respuestas; no los omitas ni resumas. " +
             "No uses markdown, negritas, ni formato de ningún tipo. Escribe texto plano sin estilos. " +
            "Si una categoría no tiene datos relevantes, omítela. No inventes datos. No incluyas recomendaciones al final.";

        var userPrompt = BuildAntecedentesPrompt(patientId);
        var model = testResultId.HasValue ? ResolveModel(testResultId.Value) : DefaultModel;

        return await SendAsync(model, systemPrompt, userPrompt, ct);
    }

    public async Task<string> GenerateTestDiagnosticoAsync(Guid testResultId, CancellationToken ct = default)
    {
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var result = await context.TestResults
            .Include(r => r.Test)
            .Include(r => r.Patient)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .FirstOrDefaultAsync(r => r.Id == testResultId, ct)
            ?? throw new InvalidOperationException("Resultado no encontrado");

        var userPrompt = BuildDiagnosticoPrompt(result);
        var model = ResolveModel(testResultId);

        const string systemPrompt =
            "Eres un psicólogo clínico evaluador de ADOS-2. Responde ÚNICAMENTE en español. " +
            "Genera un diagnóstico clínico narrativo y acotado (2-4 frases, en párrafos, sin listas, sin markdown, sin títulos) " +
            "basado en los códigos de la evaluación. Menciona los códigos o dominios más relevantes " +
            "(especialmente aquellos con valores altos) y sugiere una recomendación breve de seguimiento o intervención.";

        return await SendAsync(model, systemPrompt, userPrompt, ct);
    }

    private string ResolveModel(Guid testResultId)
    {
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var iAModel = context.TestResults
            .Where(r => r.Id == testResultId)
            .Select(r => r.Test.IAModelName)
            .FirstOrDefault();
        return string.IsNullOrEmpty(iAModel) ? DefaultModel : iAModel;
    }

    private async Task<string> SendAsync(string model, string systemPrompt, string userPrompt, CancellationToken ct)
    {
        var url = GetEndpoint();

        var requestBody = new
        {
            model,
            messages = new[]
            {
                new { role = "system", content = systemPrompt },
                new { role = "user", content = userPrompt }
            },
            temperature = 0.7,
            max_tokens = 2048
        };

        _logger.LogInformation("Enviando solicitud a IA ({Provider}/{Model})", Provider, model);

        using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct, new CancellationTokenSource(TimeSpan.FromSeconds(300)).Token);
        var response = await _httpClient.PostAsJsonAsync(url, requestBody, cts.Token);
        if (!response.IsSuccessStatusCode)
        {
            var errorBody = await response.Content.ReadAsStringAsync();
            _logger.LogError("IA API error {StatusCode}: {ErrorBody}", response.StatusCode, errorBody);
            throw new InvalidOperationException($"No se pudo generar con IA ({Provider}/{model}). Estado: {(int)response.StatusCode}.");
        }

        var json = await response.Content.ReadFromJsonAsync<JsonElement>();
        var text = json.TryGetProperty("choices", out var choices)
            && choices.GetArrayLength() > 0
            && choices[0].TryGetProperty("message", out var message)
            && message.TryGetProperty("content", out var content)
                ? content.GetString() ?? ""
            : "";

        _logger.LogInformation("Diagnóstico recibido de IA ({Model}) ({Length} caracteres)", model, text.Length);
        return text;
    }

    private string BuildDiagnosticoPrompt(TestResult result)
    {
        var patient = result.Patient;
        var sb = new StringBuilder();

        sb.AppendLine("Genera un diagnóstico clínico (observaciones al diagnóstico) para la siguiente evaluación ADOS-2:");
        sb.AppendLine($"Prueba: {result.Test?.Name ?? "Desconocida"}");

        if (patient != null)
        {
            sb.AppendLine($"Paciente: {patient.Name}");
            if (!string.IsNullOrEmpty(patient.Sexo)) sb.AppendLine($"Sexo: {patient.Sexo}");
            if (patient.BirthDate.HasValue)
            {
                var age = DateTime.Today.Year - patient.BirthDate.Value.Year -
                          (DateTime.Today.DayOfYear < patient.BirthDate.Value.DayOfYear ? 1 : 0);
                sb.AppendLine($"Edad: {age} años");
            }
        }

        sb.AppendLine();
        sb.AppendLine("Códigos de la evaluación (código = significado del valor):");

        foreach (var answer in result.Answers.OrderBy(a => a.Question.Code))
        {
            var option = answer.Question.Options.FirstOrDefault(o => o.Value == answer.Value);
            var meaning = option?.Label ?? answer.Value.ToString();
            sb.AppendLine($"{answer.Question.Code}: {meaning}");
        }

        sb.AppendLine();
        sb.AppendLine("Genera el diagnóstico ahora, solo en español, acotado y en párrafo narrativo.");

        return sb.ToString();
    }

    private string BuildAntecedentesPrompt(Guid patientId)
    {
        using var scope = _scopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var patient = context.Patients.Find(patientId);
        if (patient == null) throw new InvalidOperationException("Patient not found");

        var record = context.AnamnesisRecords
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.Options)
            .Include(r => r.Answers)
                .ThenInclude(a => a.Question)
                    .ThenInclude(q => q.TemplateQuestions)
                        .ThenInclude(tq => tq.Module)
            .FirstOrDefault(r => r.PatientId == patientId);

        if (record == null) throw new InvalidOperationException("No anamnesis record found for this patient");

        var sb = new StringBuilder();
        sb.AppendLine("Respuestas de anamnesis del paciente, agrupadas por módulo (pregunta = significado del valor):");

        var orderedAnswers = record.Answers
            .Select(a => new
            {
                Answer = a,
                ModuleOrder = a.Question.TemplateQuestions
                    .FirstOrDefault(tq => tq.TemplateId == record.TemplateId)?.Module?.Order ?? 99,
                ModuleName = a.Question.TemplateQuestions
                    .FirstOrDefault(tq => tq.TemplateId == record.TemplateId)?.Module?.Name ?? "Sin módulo",
                QuestionOrder = a.Question.TemplateQuestions
                    .FirstOrDefault(tq => tq.TemplateId == record.TemplateId)?.Order ?? 99
            })
            .OrderBy(x => x.ModuleOrder)
            .ThenBy(x => x.QuestionOrder)
            .ToList();

        var currentModule = string.Empty;
        foreach (var item in orderedAnswers)
        {
            if (item.ModuleName != currentModule)
            {
                currentModule = item.ModuleName;
                sb.AppendLine($"[{currentModule}]");
            }

            if (string.IsNullOrWhiteSpace(item.Answer.Value)) continue;

            var option = item.Answer.Question.Options
                .FirstOrDefault(o => o.Value == item.Answer.Value);
            var meaning = option?.Label ?? item.Answer.Value;
            sb.AppendLine($"{item.Answer.Question.Label}: {meaning}");
        }

        return sb.ToString();
    }
}