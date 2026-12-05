using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using WebAPI.DTOs.Auth;
using WebAPI.Models.Identity;
using WebAPI.Services.Interfaces;
using WebAPI.DTOs.Users;
namespace WebAPI.Services;

public class AuthService : IAuthService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IConfiguration _configuration;

    public AuthService(
        UserManager<ApplicationUser> userManager,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _configuration = configuration;
    }

    public async Task<AuthResponseDto?> RegisterAsync(RegisterRequestDto dto)
    {
        var email = dto.Email.Trim();

        var existingUser = await _userManager.FindByEmailAsync(email);

        if (existingUser is not null)
        {
            return null;
        }

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email,
            FirstName = dto.FirstName.Trim(),
            LastName = dto.LastName.Trim(),
            PhoneNumber = dto.PhoneNumber.Trim(),
            IsActive = true
        };

        var result = await _userManager.CreateAsync(user, dto.Password);

        if (!result.Succeeded)
        {
            throw new InvalidOperationException(
                string.Join("; ", result.Errors.Select(e => e.Description)));
        }

        var roleResult = await _userManager.AddToRoleAsync(user, "Customer");

        if (!roleResult.Succeeded)
        {
            await _userManager.DeleteAsync(user);

            throw new InvalidOperationException(
                string.Join("; ", roleResult.Errors.Select(e => e.Description)));
        }

        return await GenerateAuthResponseAsync(user);
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginRequestDto dto)
    {
        var email = dto.Email.Trim();

        var user = await _userManager.FindByEmailAsync(email);

        if (user is null || !user.IsActive)
        {
            return null;
        }

        var passwordValid = await _userManager.CheckPasswordAsync(
            user,
            dto.Password);

        if (!passwordValid)
        {
            return null;
        }

        return await GenerateAuthResponseAsync(user);
    }

    public async Task<UserProfileDto?> GetProfileAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);

        if (user is null)
            return null;

        return new UserProfileDto
        {
            UserId = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email ?? string.Empty,
            PhoneNumber = user.PhoneNumber ?? string.Empty,
            CreatedDate = user.CreatedDate
        };
    }

    public async Task<UserProfileDto?> UpdateProfileAsync(
        string userId,
        UpdateUserProfileDto dto)
    {
        var user = await _userManager.FindByIdAsync(userId);

        if (user is null)
            return null;

        user.FirstName = dto.FirstName.Trim();
        user.LastName = dto.LastName.Trim();
        user.PhoneNumber = dto.PhoneNumber.Trim();

        var result = await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
        {
            throw new InvalidOperationException(
                string.Join("; ", result.Errors.Select(e => e.Description)));
        }

        return await GetProfileAsync(userId);
    }

    public async Task<bool> ChangePasswordAsync(
        string userId,
        ChangePasswordDto dto)
    {
        var user = await _userManager.FindByIdAsync(userId);

        if (user is null)
            return false;

        var result = await _userManager.ChangePasswordAsync(
            user,
            dto.CurrentPassword,
            dto.NewPassword);

        if (!result.Succeeded)
        {
            throw new InvalidOperationException(
                string.Join("; ", result.Errors.Select(e => e.Description)));
        }

        return true;
    }

    public async Task<IEnumerable<AdminUserDto>> GetAllUsersAsync()
    {
        var users = _userManager.Users
            .OrderBy(u => u.LastName)
            .ThenBy(u => u.FirstName)
            .ToList();

        var result = new List<AdminUserDto>();

        foreach (var user in users)
        {
            var roles = await _userManager.GetRolesAsync(user);

            result.Add(new AdminUserDto
            {
                UserId = user.Id,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Email = user.Email ?? string.Empty,
                PhoneNumber = user.PhoneNumber ?? string.Empty,
                Role = roles.FirstOrDefault() ?? string.Empty,
                IsActive = user.IsActive,
                CreatedDate = user.CreatedDate
            });
        }

        return result;
    }

    public async Task<AdminUserDto?> GetUserByIdAsync(string userId)
    {
        var user = await _userManager.FindByIdAsync(userId);

        if (user is null)
            return null;

        var roles = await _userManager.GetRolesAsync(user);

        return new AdminUserDto
        {
            UserId = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email ?? string.Empty,
            PhoneNumber = user.PhoneNumber ?? string.Empty,
            Role = roles.FirstOrDefault() ?? string.Empty,
            IsActive = user.IsActive,
            CreatedDate = user.CreatedDate
        };
    }

    private async Task<AuthResponseDto> GenerateAuthResponseAsync(
        ApplicationUser user)
    {
        var jwtSettings = _configuration.GetSection("Jwt");

        var secretKey = jwtSettings["SecretKey"]
            ?? throw new InvalidOperationException(
                "JWT SecretKey is missing.");

        var issuer = jwtSettings["Issuer"]
            ?? throw new InvalidOperationException(
                "JWT Issuer is missing.");

        var audience = jwtSettings["Audience"]
            ?? throw new InvalidOperationException(
                "JWT Audience is missing.");

        var expirationMinutes = int.Parse(
            jwtSettings["ExpirationInMinutes"] ?? "30");

        var expiration = DateTime.UtcNow.AddMinutes(expirationMinutes);

        var roles = await _userManager.GetRolesAsync(user);

        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Name, user.UserName ?? string.Empty),
            new(ClaimTypes.Email, user.Email ?? string.Empty),
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        claims.AddRange(roles.Select(role =>
            new Claim(ClaimTypes.Role, role)));

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(secretKey));

        var credentials = new SigningCredentials(
            key,
            SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiration,
            signingCredentials: credentials);

        return new AuthResponseDto
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            Expiration = expiration,
            UserId = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email ?? string.Empty,
            Role = roles.FirstOrDefault() ?? string.Empty,
            PhoneNumber = user.PhoneNumber ?? string.Empty,
        };
    }

    public async Task<AdminUserDto?> UpdateUserStatusAsync(
    string userId,
    bool isActive,
    string currentAdminId)
    {
        var user = await _userManager.FindByIdAsync(userId);

        if (user is null)
            return null;

        // Prevent an Admin from deactivating their own account.
        if (user.Id == currentAdminId && !isActive)
            throw new InvalidOperationException(
                "You cannot deactivate your own account.");

        user.IsActive = isActive;

        var result = await _userManager.UpdateAsync(user);

        if (!result.Succeeded)
            throw new InvalidOperationException(
                string.Join("; ", result.Errors.Select(e => e.Description)));

        return await GetUserByIdAsync(userId);
    }

    public async Task<AdminUserDto?> UpdateUserRoleAsync(
    string userId,
    string newRole,
    string currentAdminId)
    {
        // 1. Validate the requested role.
        var allowedRoles = new[] { "Customer", "Teller", "Admin" };

        if (!allowedRoles.Contains(newRole))
            throw new InvalidOperationException("Invalid role.");

        // 2. Find the target user.
        var user = await _userManager.FindByIdAsync(userId);

        if (user is null)
            return null;

        // 3. Retrieve the user's current roles.
        var currentRoles = await _userManager.GetRolesAsync(user);

        // 4. Prevent an Admin from demoting themselves.
        if (user.Id == currentAdminId &&
            currentRoles.Contains("Admin") &&
            newRole != "Admin")
        {
            throw new InvalidOperationException(
                "You cannot remove your own Admin role.");
        }

        // 5. Prevent removing the last Admin.
        if (currentRoles.Contains("Admin") && newRole != "Admin")
        {
            var admins = await _userManager.GetUsersInRoleAsync("Admin");

            if (admins.Count <= 1)
            {
                throw new InvalidOperationException(
                    "Cannot remove the last remaining Admin.");
            }
        }

        // 6. Remove existing roles.
        if (currentRoles.Any())
        {
            var removeResult = await _userManager.RemoveFromRolesAsync(
                user,
                currentRoles);

            if (!removeResult.Succeeded)
            {
                throw new InvalidOperationException(
                    string.Join("; ", removeResult.Errors.Select(e => e.Description)));
            }
        }

        // 7. Assign the new role.
        var addResult = await _userManager.AddToRoleAsync(user, newRole);

        if (!addResult.Succeeded)
        {
            // Restore the previous roles if assigning the new role fails.
            if (currentRoles.Any())
            {
                await _userManager.AddToRolesAsync(user, currentRoles);
            }

            throw new InvalidOperationException(
                string.Join("; ", addResult.Errors.Select(e => e.Description)));
        }

        // 8. Return the updated user.
        return await GetUserByIdAsync(userId);
    }
}