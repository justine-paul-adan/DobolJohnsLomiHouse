using WebAPI.DTOs.Auth;
using WebAPI.DTOs.Users;

namespace WebAPI.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponseDto?> RegisterAsync(RegisterRequestDto dto);

    Task<AuthResponseDto?> LoginAsync(LoginRequestDto dto);

    Task<UserProfileDto?> GetProfileAsync(string userId);

    Task<UserProfileDto?> UpdateProfileAsync(
        string userId,
        UpdateUserProfileDto dto);

    Task<bool> ChangePasswordAsync(
        string userId,
        ChangePasswordDto dto);

    Task<IEnumerable<AdminUserDto>> GetAllUsersAsync();

    Task<AdminUserDto?> GetUserByIdAsync(string userId);
    Task<AdminUserDto?> UpdateUserStatusAsync(
    string userId,
    bool isActive,
    string currentAdminId);
    Task<AdminUserDto?> UpdateUserRoleAsync(
    string userId,
    string newRole,
    string currentAdminId);
}