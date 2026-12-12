using System.ComponentModel.DataAnnotations;

namespace SistemaGestao.DTOs;

public class RegisterDto
{
    [Required, StringLength(100)]
    public string Nome { get; set; } = string.Empty;
    
    [Required, EmailAddress, StringLength(150)]
    public string Email { get; set; } = string.Empty;
    
    [Required, MinLength(6)]
    public string Senha { get; set; } = string.Empty;
}

public class LoginDto
{
    [Required]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    public string Senha { get; set; } = string.Empty;
}