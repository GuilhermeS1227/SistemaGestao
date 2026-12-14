using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaGestao.Data;
using SistemaGestao.Models;
using Microsoft.AspNetCore.Authorization;

namespace SistemaGestao.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProdutosController: ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;

    private static readonly string[] ExtensoesPermitidas = { ".jpg", ".jpeg", ".png", ".webp" };
    private const long TamanhoMaximo = 2 * 1024 * 1024; //2 MB

    public ProdutosController(AppDbContext context, IWebHostEnvironment env)
    {
        _context = context;
        _env = env;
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

        ApagarImagem(produto.ImagemUrl);

        return NoContent();
    }

    // POST api/produtos/5/imagem
    [HttpPost("{id}/imagem")]
    public async Task<IActionResult> UploadImagem(int id, IFormFile arquivo)
    {
        var produto = await _context.Produtos.FindAsync(id);

        if (produto == null)    
            return NotFound();
        
        if (arquivo == null || arquivo.Length == 0)
            return BadRequest(new {mensagem = "Envie um arquivo"});

        if (arquivo.Length > TamanhoMaximo)
            return BadRequest(new {mensagem = "A imagem deve ter no maximo 2 MB"});

        var extensao = Path.GetExtension(arquivo.FileName).ToLowerInvariant();

        if(!ExtensoesPermitidas.Contains(extensao))
            return BadRequest(new {mensagem = "Formato invalido. Use JPG, PNG OU WEBP"});
        
        var pasta = Path.Combine(_env.ContentRootPath, "uploads", "produtos");
        Directory.CreateDirectory(pasta);

        var nomeArquivo = $"{Guid.NewGuid()}{extensao}";
        var caminho = Path.Combine(pasta, nomeArquivo);

        using (var stream = new FileStream(caminho, FileMode.Create))
        {
            await arquivo.CopyToAsync(stream);
        }

        //Se ja existia imagem, apaga a antiga
        ApagarImagem(produto.ImagemUrl);

        produto.ImagemUrl = $"/uploads/produtos/{nomeArquivo}";
        await _context.SaveChangesAsync();

        return Ok(new { imagemUrl = produto.ImagemUrl });
    }

    private void ApagarImagem(string? imagemUrl)
{
    if(string.IsNullOrEmpty(imagemUrl))
        return;
    
    //GetFileName garante que so o nome do arquivo seja usado - evita "../" no caminho
    var nomeArquivo = Path.GetFileName(imagemUrl);
    var caminho = Path.Combine(_env.ContentRootPath, "uploads", "produtos", nomeArquivo);

    if (System.IO.File.Exists(caminho))
        System.IO.File.Delete(caminho);
}
}

