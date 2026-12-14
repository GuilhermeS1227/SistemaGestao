using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaGestao.Data;
using SistemaGestao.Models;
using Microsoft.AspNetCore.Authorization;

namespace SistemaGestao.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ClientesController : ControllerBase
{
    private readonly AppDbContext _context;

    public ClientesController(AppDbContext context)
    {
        _context = context;
    }

    // GET api/clientes
    [HttpGet]
    public async Task<ActionResult<List<Cliente>>> GetAll()
    {
        return await _context.Clientes.ToListAsync();
    }

    // GET api/clientes/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Cliente>> GetById(int id)
    {
        var cliente = await _context.Clientes.FindAsync(id);

        if (cliente == null)
            return NotFound();

        return cliente;
    }

    //POST api/clientes
    [HttpPost]
    public async Task<ActionResult<Cliente>> Create(Cliente cliente)
    {
        cliente.Id = 0;
        cliente.CriadoEm = DateTime.Now;

        _context.Clientes.Add(cliente);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = cliente.Id }, cliente);
    }

    //PUT api/clientes/5
     [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Cliente dados)
    {
        var cliente = await _context.Clientes.FindAsync(id);

        if (cliente == null)
            return NotFound();

        cliente.Nome = dados.Nome;
        cliente.Email = dados.Email;
        cliente.Telefone = dados.Telefone;
        cliente.Cep = dados.Cep;
        cliente.Endereco = dados.Endereco;
        cliente.Cidade = dados.Cidade;
        cliente.Estado = dados.Estado;

        await _context.SaveChangesAsync();

        return NoContent();
    }

    //DELETE api/delete/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var cliente = await _context.Clientes.FindAsync(id);

        if (cliente == null)
            return NotFound();

        try
        {
            _context.Clientes.Remove(cliente);
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            //O banco impede apagar cliente que ja tem vendas (chave estrangeira)
            return Conflict(new { mensagem = "Nao e possivel excluir: ESte cliente possui vendas."});
        }
        return NoContent();
    }
}