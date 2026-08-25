using Ado.Api.DTOs.Results;

namespace Ado.Api.Services.Interfaces;

public interface IPdfService
{
    byte[] GenerateInforme(ResultDetailDto result);
}
