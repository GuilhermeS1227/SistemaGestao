using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaGestao.Data;
using SistemaGestao.DTOs;
using SistemaGestao.Models;
using SistemaGestao.Services;

namespace SistemaGestao.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly TokenService _tokenService;

    public AuthController(AppDbContext context, TokenService tokenService)
    {
        _context = context;
        _tokenService = tokenService;
    }

    //POST api/auth/register
    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var email = dto.Email.Trim().ToLower();

        if (await _context.Usuarios.AnyAsync(u => u.Email == email))
            return Conflict(new { mensagem = "Já existe um usuario com este e-mail"});

        var usuario = new Usuario
        {
            Nome = dto.Nome.Trim(),
            Email = email,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(dto.Senha),
            CriadoEm = DateTime.Now
        };

        _context.Usuarios.Add(usuario);
        await _context.SaveChangesAsync();

        // nao devolver o hash da senha
        return StatusCode(201, new { usuario.Id, usuario.Nome, usuario.Email});

    }

    //POST api/auth/login
    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var email = dto.Email.Trim().ToLower();

        var usuario = await _context.Usuarios.FirstOrDefaultAsync(u => u.Email == email);

        // mesma mensagem para e-ail inexistente e senha errada: nao revela qual falhou
        if(usuario == null || !BCrypt.Net.BCrypt.Verify(dto.Senha, usuario.SenhaHash))
            return Unauthorized(new { mensagem = "E-mail ou senha invalidos"});

        var (token, expira) = _tokenService.GerarToken(usuario);

        return Ok(new { token, expiraEM = expira, nome = usuario.Nome, email = usuario.Email});
    }
}