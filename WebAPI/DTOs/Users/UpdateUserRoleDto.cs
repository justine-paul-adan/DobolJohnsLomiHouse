using System.ComponentModel.DataAnnotations;

namespace WebAPI.DTOs.Users;

public class UpdateUserRoleDto
{
    [Required]
    public string Role { get; set; } = string.Empty;
}