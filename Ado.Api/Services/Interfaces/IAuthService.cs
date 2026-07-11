using Ado.Api.DTOs.Auth;

namespace Ado.Api.Services.Interfaces;

public interface IAuthService
{
    Task<TokenResponse> LoginAsync(LoginRequest request);
    Task<TokenResponse> RegisterAsync(RegisterRequest request);
    Task<UserInfo?> GetCurrentUserAsync(Guid userId);
}
