using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Moq;
using WebAPI.DTOs.Auth;
using WebAPI.DTOs.Users;
using WebAPI.Models.Identity;
using WebAPI.Services;

namespace WebAPI.Tests.Services;

public class AuthServiceTests
{
    private readonly Mock<UserManager<ApplicationUser>> _userManagerMock;
    private readonly IConfiguration _configuration;
    private readonly AuthService _service;

    public AuthServiceTests()
    {
        var userStoreMock = new Mock<IUserStore<ApplicationUser>>();

        _userManagerMock = new Mock<UserManager<ApplicationUser>>(
            userStoreMock.Object,
            null!,
            null!,
            null!,
            null!,
            null!,
            null!,
            null!,
            null!);

        var settings = new Dictionary<string, string?>
        {
            ["Jwt:SecretKey"] = "ThisIsASecretKeyForTestingOnly123456789",
            ["Jwt:Issuer"] = "DobolJohnsLomiHouse",
            ["Jwt:Audience"] = "DobolJohnsLomiHouseClient",
            ["Jwt:ExpirationInMinutes"] = "30"
        };

        _configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();

        _service = new AuthService(
            _userManagerMock.Object,
            _configuration);
    }

    [Fact]
    public async Task RegisterAsync_WithValidData_CreatesCustomer()
    {
        // Arrange
        var dto = new RegisterRequestDto
        {
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09171234567",
            Password = "John@12345",
            ConfirmPassword = "John@12345"
        };

        ApplicationUser? createdUser = null;

        _userManagerMock
            .Setup(x => x.FindByEmailAsync(dto.Email))
            .ReturnsAsync((ApplicationUser?)null);

        _userManagerMock
            .Setup(x => x.CreateAsync(
                It.IsAny<ApplicationUser>(),
                dto.Password))
            .Callback<ApplicationUser, string>((user, _) =>
                createdUser = user)
            .ReturnsAsync(IdentityResult.Success);

        _userManagerMock
            .Setup(x => x.AddToRoleAsync(
                It.IsAny<ApplicationUser>(),
                "Customer"))
            .ReturnsAsync(IdentityResult.Success);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(
                It.IsAny<ApplicationUser>()))
            .ReturnsAsync(new List<string> { "Customer" });

        // Act
        var result = await _service.RegisterAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("john@example.com", result.Email);
        Assert.Equal("John", result.FirstName);
        Assert.Equal("Doe", result.LastName);
        Assert.Equal("Customer", result.Role);
        Assert.False(string.IsNullOrWhiteSpace(result.Token));

        Assert.NotNull(createdUser);
        Assert.Equal("john@example.com", createdUser.Email);
        Assert.True(createdUser.IsActive);

        _userManagerMock.Verify(
            x => x.AddToRoleAsync(createdUser!, "Customer"),
            Times.Once);
    }

    [Fact]
    public async Task RegisterAsync_WithExistingEmail_ReturnsNull()
    {
        // Arrange
        var dto = new RegisterRequestDto
        {
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09171234567",
            Password = "John@12345",
            ConfirmPassword = "John@12345"
        };

        var existingUser = new ApplicationUser
        {
            Email = dto.Email
        };

        _userManagerMock
            .Setup(x => x.FindByEmailAsync(dto.Email))
            .ReturnsAsync(existingUser);

        // Act
        var result = await _service.RegisterAsync(dto);

        // Assert
        Assert.Null(result);

        _userManagerMock.Verify(
            x => x.CreateAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task LoginAsync_WithValidCredentials_ReturnsAuthResponse()
    {
        // Arrange
        var dto = new LoginRequestDto
        {
            Email = "john@example.com",
            Password = "John@12345"
        };

        var user = new ApplicationUser
        {
            Id = "user-001",
            UserName = dto.Email,
            Email = dto.Email,
            FirstName = "John",
            LastName = "Doe",
            IsActive = true
        };

        _userManagerMock
            .Setup(x => x.FindByEmailAsync(dto.Email))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.CheckPasswordAsync(user, dto.Password))
            .ReturnsAsync(true);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(user))
            .ReturnsAsync(new List<string> { "Customer" });

        // Act
        var result = await _service.LoginAsync(dto);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("user-001", result.UserId);
        Assert.Equal("john@example.com", result.Email);
        Assert.Equal("Customer", result.Role);
        Assert.False(string.IsNullOrWhiteSpace(result.Token));
    }

    [Fact]
    public async Task LoginAsync_WithIncorrectPassword_ReturnsNull()
    {
        // Arrange
        var dto = new LoginRequestDto
        {
            Email = "john@example.com",
            Password = "WrongPassword123!"
        };

        var user = new ApplicationUser
        {
            Id = "user-001",
            Email = dto.Email,
            IsActive = true
        };

        _userManagerMock
            .Setup(x => x.FindByEmailAsync(dto.Email))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.CheckPasswordAsync(user, dto.Password))
            .ReturnsAsync(false);

        // Act
        var result = await _service.LoginAsync(dto);

        // Assert
        Assert.Null(result);

        _userManagerMock.Verify(
            x => x.GetRolesAsync(It.IsAny<ApplicationUser>()),
            Times.Never);
    }

    [Fact]
    public async Task LoginAsync_WithInactiveAccount_ReturnsNull()
    {
        // Arrange
        var dto = new LoginRequestDto
        {
            Email = "john@example.com",
            Password = "John@12345"
        };

        var user = new ApplicationUser
        {
            Id = "user-001",
            Email = dto.Email,
            IsActive = false
        };

        _userManagerMock
            .Setup(x => x.FindByEmailAsync(dto.Email))
            .ReturnsAsync(user);

        // Act
        var result = await _service.LoginAsync(dto);

        // Assert
        Assert.Null(result);

        _userManagerMock.Verify(
            x => x.CheckPasswordAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task GetProfileAsync_WithExistingUser_ReturnsProfile()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09171234567",
            CreatedDate = DateTime.UtcNow
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        // Act
        var result = await _service.GetProfileAsync("user-001");

        // Assert
        Assert.NotNull(result);
        Assert.Equal("user-001", result.UserId);
        Assert.Equal("John", result.FirstName);
        Assert.Equal("Doe", result.LastName);
        Assert.Equal("john@example.com", result.Email);
        Assert.Equal("09171234567", result.PhoneNumber);
    }

    [Fact]
    public async Task GetProfileAsync_WithNonExistingUser_ReturnsNull()
    {
        // Arrange
        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-999"))
            .ReturnsAsync((ApplicationUser?)null);

        // Act
        var result = await _service.GetProfileAsync("user-999");

        // Assert
        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateProfileAsync_WithValidData_UpdatesProfile()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09170000000"
        };

        var dto = new UpdateUserProfileDto
        {
            FirstName = "Jonathan",
            LastName = "Smith",
            PhoneNumber = "09171234567"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.UpdateAsync(user))
            .ReturnsAsync(IdentityResult.Success);

        // Act
        var result = await _service.UpdateProfileAsync("user-001", dto);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Jonathan", result.FirstName);
        Assert.Equal("Smith", result.LastName);
        Assert.Equal("09171234567", result.PhoneNumber);
        Assert.Equal("john@example.com", result.Email);

        _userManagerMock.Verify(
            x => x.UpdateAsync(user),
            Times.Once);
    }

    [Fact]
    public async Task UpdateProfileAsync_WithNonExistingUser_ReturnsNull()
    {
        // Arrange
        var dto = new UpdateUserProfileDto
        {
            FirstName = "Jonathan",
            LastName = "Smith",
            PhoneNumber = "09171234567"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-999"))
            .ReturnsAsync((ApplicationUser?)null);

        // Act
        var result = await _service.UpdateProfileAsync("user-999", dto);

        // Assert
        Assert.Null(result);

        _userManagerMock.Verify(
            x => x.UpdateAsync(It.IsAny<ApplicationUser>()),
            Times.Never);
    }

    [Fact]
    public async Task ChangePasswordAsync_WithValidData_ReturnsTrue()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            Email = "john@example.com"
        };

        var dto = new ChangePasswordDto
        {
            CurrentPassword = "OldPassword@123",
            NewPassword = "NewPassword@123",
            ConfirmNewPassword = "NewPassword@123"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.ChangePasswordAsync(
                user,
                dto.CurrentPassword,
                dto.NewPassword))
            .ReturnsAsync(IdentityResult.Success);

        // Act
        var result = await _service.ChangePasswordAsync("user-001", dto);

        // Assert
        Assert.True(result);

        _userManagerMock.Verify(
            x => x.ChangePasswordAsync(
                user,
                dto.CurrentPassword,
                dto.NewPassword),
            Times.Once);
    }

    [Fact]
    public async Task ChangePasswordAsync_WithIncorrectCurrentPassword_ThrowsException()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            Email = "john@example.com"
        };

        var dto = new ChangePasswordDto
        {
            CurrentPassword = "WrongPassword@123",
            NewPassword = "NewPassword@123",
            ConfirmNewPassword = "NewPassword@123"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.ChangePasswordAsync(
                user,
                dto.CurrentPassword,
                dto.NewPassword))
            .ReturnsAsync(IdentityResult.Failed(
                new IdentityError
                {
                    Description = "Incorrect password."
                }));

        // Act & Assert
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.ChangePasswordAsync("user-001", dto));

        Assert.Contains("Incorrect password.", exception.Message);
    }

    [Fact]
    public async Task ChangePasswordAsync_WithNonExistingUser_ReturnsFalse()
    {
        // Arrange
        var dto = new ChangePasswordDto
        {
            CurrentPassword = "OldPassword@123",
            NewPassword = "NewPassword@123",
            ConfirmNewPassword = "NewPassword@123"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-999"))
            .ReturnsAsync((ApplicationUser?)null);

        // Act
        var result = await _service.ChangePasswordAsync("user-999", dto);

        // Assert
        Assert.False(result);

        _userManagerMock.Verify(
            x => x.ChangePasswordAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<string>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task GetAllUsersAsync_WithExistingUsers_ReturnsAdminUsers()
    {
        // Arrange
        var users = new List<ApplicationUser>
    {
        new()
        {
            Id = "user-001",
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09171234567",
            IsActive = true,
            CreatedDate = DateTime.UtcNow
        },
        new()
        {
            Id = "user-002",
            FirstName = "Jane",
            LastName = "Smith",
            Email = "jane@example.com",
            PhoneNumber = "09181234567",
            IsActive = true,
            CreatedDate = DateTime.UtcNow
        }
    };

        _userManagerMock
            .Setup(x => x.Users)
            .Returns(users.AsQueryable());

        _userManagerMock
            .Setup(x => x.GetRolesAsync(users[0]))
            .ReturnsAsync(new List<string> { "Customer" });

        _userManagerMock
            .Setup(x => x.GetRolesAsync(users[1]))
            .ReturnsAsync(new List<string> { "Teller" });

        // Act
        var result = (await _service.GetAllUsersAsync()).ToList();

        // Assert
        Assert.Equal(2, result.Count);

        Assert.Equal("John", result[0].FirstName);
        Assert.Equal("Doe", result[0].LastName);
        Assert.Equal("Customer", result[0].Role);

        Assert.Equal("Jane", result[1].FirstName);
        Assert.Equal("Smith", result[1].LastName);
        Assert.Equal("Teller", result[1].Role);
    }

    [Fact]
    public async Task GetUserByIdAsync_WithExistingUser_ReturnsAdminUser()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09171234567",
            IsActive = true,
            CreatedDate = DateTime.UtcNow
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(user))
            .ReturnsAsync(new List<string> { "Customer" });

        // Act
        var result = await _service.GetUserByIdAsync("user-001");

        // Assert
        Assert.NotNull(result);
        Assert.Equal("user-001", result.UserId);
        Assert.Equal("John", result.FirstName);
        Assert.Equal("Doe", result.LastName);
        Assert.Equal("john@example.com", result.Email);
        Assert.Equal("Customer", result.Role);
        Assert.True(result.IsActive);
    }

    [Fact]
    public async Task GetUserByIdAsync_WithNonExistingUser_ReturnsNull()
    {
        // Arrange
        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-999"))
            .ReturnsAsync((ApplicationUser?)null);

        // Act
        var result = await _service.GetUserByIdAsync("user-999");

        // Assert
        Assert.Null(result);

        _userManagerMock.Verify(
            x => x.GetRolesAsync(It.IsAny<ApplicationUser>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateUserStatusAsync_WithValidUser_DeactivatesAccount()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            IsActive = true
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.UpdateAsync(user))
            .ReturnsAsync(IdentityResult.Success);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(user))
            .ReturnsAsync(new List<string> { "Customer" });

        // Act
        var result = await _service.UpdateUserStatusAsync(
            "user-001", false, "admin-001");

        // Assert
        Assert.NotNull(result);
        Assert.False(result.IsActive);
        Assert.False(user.IsActive);

        _userManagerMock.Verify(
            x => x.UpdateAsync(user),
            Times.Once);
    }

    [Fact]
    public async Task UpdateUserStatusAsync_WhenAdminDeactivatesSelf_ThrowsException()
    {
        // Arrange
        var admin = new ApplicationUser
        {
            Id = "admin-001",
            FirstName = "Admin",
            LastName = "User",
            Email = "admin@example.com",
            IsActive = true
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("admin-001"))
            .ReturnsAsync(admin);

        // Act & Assert
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateUserStatusAsync(
                "admin-001", false, "admin-001"));

        Assert.Contains("cannot deactivate your own account", exception.Message);

        _userManagerMock.Verify(
            x => x.UpdateAsync(It.IsAny<ApplicationUser>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateUserStatusAsync_WithNonExistingUser_ReturnsNull()
    {
        // Arrange
        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-999"))
            .ReturnsAsync((ApplicationUser?)null);

        // Act
        var result = await _service.UpdateUserStatusAsync(
            "user-999", false, "admin-001");

        // Assert
        Assert.Null(result);

        _userManagerMock.Verify(
            x => x.UpdateAsync(It.IsAny<ApplicationUser>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateUserRoleAsync_WithValidRole_UpdatesUserRole()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            FirstName = "John",
            LastName = "Doe",
            Email = "john@example.com",
            PhoneNumber = "09171234567",
            IsActive = true,
            CreatedDate = DateTime.UtcNow
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(user))
            .ReturnsAsync(new List<string> { "Customer" });

        _userManagerMock
            .Setup(x => x.RemoveFromRolesAsync(
                user,
                It.Is<IList<string>>(roles =>
                    roles.Contains("Customer"))))
            .ReturnsAsync(IdentityResult.Success);

        _userManagerMock
            .Setup(x => x.AddToRoleAsync(user, "Teller"))
            .ReturnsAsync(IdentityResult.Success);

        _userManagerMock
            .SetupSequence(x => x.GetRolesAsync(user))
            .ReturnsAsync(new List<string> { "Customer" })
            .ReturnsAsync(new List<string> { "Teller" });

        // Act
        var result = await _service.UpdateUserRoleAsync(
            "user-001",
            "Teller",
            "admin-001");

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Teller", result.Role);

        _userManagerMock.Verify(
            x => x.RemoveFromRolesAsync(
                user,
                It.IsAny<IList<string>>()),
            Times.Once);

        _userManagerMock.Verify(
            x => x.AddToRoleAsync(user, "Teller"),
            Times.Once);
    }

    [Fact]
    public async Task UpdateUserRoleAsync_WithInvalidRole_ThrowsException()
    {
        // Arrange
        var user = new ApplicationUser
        {
            Id = "user-001",
            Email = "john@example.com"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("user-001"))
            .ReturnsAsync(user);

        // Act
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateUserRoleAsync(
                "user-001",
                "SuperAdmin",
                "admin-001"));

        // Assert
        Assert.Equal("Invalid role.", exception.Message);

        _userManagerMock.Verify(
            x => x.RemoveFromRolesAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<IEnumerable<string>>()),
            Times.Never);

        _userManagerMock.Verify(
            x => x.AddToRoleAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<string>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateUserRoleAsync_WhenAdminDemotesSelf_ThrowsException()
    {
        // Arrange
        var admin = new ApplicationUser
        {
            Id = "admin-001",
            FirstName = "Admin",
            LastName = "User",
            Email = "admin@example.com"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("admin-001"))
            .ReturnsAsync(admin);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(admin))
            .ReturnsAsync(new List<string> { "Admin" });

        // Act
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateUserRoleAsync(
                "admin-001",
                "Customer",
                "admin-001"));

        // Assert
        Assert.Contains("cannot remove your own Admin role", exception.Message);

        _userManagerMock.Verify(
            x => x.RemoveFromRolesAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<IEnumerable<string>>()),
            Times.Never);
    }

    [Fact]
    public async Task UpdateUserRoleAsync_WhenRemovingLastAdmin_ThrowsException()
    {
        // Arrange
        var admin = new ApplicationUser
        {
            Id = "admin-001",
            FirstName = "Admin",
            LastName = "User",
            Email = "admin@example.com"
        };

        _userManagerMock
            .Setup(x => x.FindByIdAsync("admin-001"))
            .ReturnsAsync(admin);

        _userManagerMock
            .Setup(x => x.GetRolesAsync(admin))
            .ReturnsAsync(new List<string> { "Admin" });

        _userManagerMock
            .Setup(x => x.GetUsersInRoleAsync("Admin"))
            .ReturnsAsync(new List<ApplicationUser> { admin });

        // Act
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(
            () => _service.UpdateUserRoleAsync(
                "admin-001",
                "Teller",
                "another-admin-001"));

        // Assert
        Assert.Contains("last remaining Admin", exception.Message);

        _userManagerMock.Verify(
            x => x.RemoveFromRolesAsync(
                It.IsAny<ApplicationUser>(),
                It.IsAny<IEnumerable<string>>()),
            Times.Never);
    }
}