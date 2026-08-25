namespace Ado.Api.Services.Interfaces;

public interface IIAService
{
    Task<string> GenerateAntecedentesAsync(Guid patientId, CancellationToken ct = default, Guid? testResultId = null);

    Task<string> GenerateTestDiagnosticoAsync(Guid testResultId, CancellationToken ct = default);
}
