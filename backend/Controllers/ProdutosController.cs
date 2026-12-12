using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaGestao.Data;
using SistemaGestao.Models;

namespace SistemaGestao.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProdutosController: ControllerBase
{
    private readonly AppDbContext _context;

    public ProdutosController(AppDbContext context)
    {
        _context = context;
    }

    //GET api/produtos
    [HttpGet]
    public async Task<ActionResult<List<Produto>>> GetAll()
    {
        return await _context.Produtos.ToListAsync();
    }

    //GET api/produtos/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Produto>> GetById(int id)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)
            return NotFound();

        return produto;
    }

    // POST api/produtos
    [HttpPost]
    public async Task<ActionResult<Produto>> Create(Produto produto)
    {
        produto.Id = 0;
        produto.CriadoEm = DateTime.Now;
        produto.ImagemUrl = null; 

        _context.Produtos.Add(produto);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = produto.Id}, produto);
    }

    // PUT api/produtos/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Produto dados)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)
            return NotFound();

        produto.Nome = dados.Nome;
        produto.descricao = dados.descricao;
        produto.Preco = dados.Preco;
        produto.Estoque = dados.Estoque;
        // ImagemUrl nao e alterada aqui, para edutar o produto e nao apagar a imagem

        await _context.SaveChangesAsync();

        return NoContent();
    }

    //DELETE api/produtos/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)
            return NotFound();

        try
        {
            _context.Produtos.Remove(produto);
            await _context.SaveChangesAsync();
        } catch (DbUpdateException)
        {
            return Conflict(new { mensagem = "Nao e possivel excluir: este produto ja foi vendido"});
        }

        return NoContent();
    }
}