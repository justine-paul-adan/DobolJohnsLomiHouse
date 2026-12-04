using System.ComponentModel.DataAnnotations;

namespace WebAPI.DTOs.Users;

public class UpdateUserStatusDto
{
    [Required]
    public bool? IsActive { get; set; }
}