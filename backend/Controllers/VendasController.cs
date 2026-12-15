using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaGestao.Data;
using SistemaGestao.DTOs;
using SistemaGestao.Models;

namespace SistemaGestao.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class VendasController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public VendasController(AppDbContext context)
    {
        _context = context;
    }

    // Como converter uma Vendas do banco no formato de resposta (usado na lista e no detalhe)
    private static readonly Expression<Func<Venda, VendaResponseDto>> ParaDto = v => new VendaResponseDto
    {
        Id = v.Id,
        ClienteId = v.ClienteId,
        ClienteNome = v.Cliente!.Nome,
        DataVenda = v.DataVenda,
        Total = v.Total,
        Itens = v.Itens.Select(i => new ItemVendaResponseDto
        {
            ProdutoId = i.ProdutoId,
            ProdutoNome = i.Produto!.Nome,
            Quantidade = i.Quantidade,
            PrecoUnitario = i.PrecoUnitario,
            Subtotal = i.Quantidade * i.PrecoUnitario
        }).ToList()
    };

    // GET api/vendas
    [HttpGet]
    public async Task<ActionResult<List<VendaResponseDto>>> GetAll()
    {
        return await _context.Vendas
            .OrderByDescending(v => v.DataVenda)
            .Select(ParaDto)
            .ToListAsync();
    }

    //GET api/vendas/5
    [HttpGet("{id}")]
    public async Task<ActionResult<VendaResponseDto>> GetById(int id)
    {
        var venda = await _context.Vendas 
            .Where(v => v.Id == id)
            .Select(ParaDto)
            .FirstOrDefaultAsync();

        if (venda == null)
            return NotFound();
        
        return venda;
    }

    //POST api/vendas
    [HttpPost]
    public async Task<ActionResult<VendaResponseDto>> Create(VendaCreateDto dto)
    {
        var cliente = await _context.Clientes.FindAsync(dto.ClienteId);

        if (cliente == null)
            return BadRequest(new { mensagem = "Cliente nao encontrado"});

        // se o mesmo produto aparecer duas vezes, soma a quantidade
        var itens = dto.Itens 
            .GroupBy(i => i.ProdutoId)
            .Select(g => new {ProdutoId = g.Key, Quantidade = g.Sum(i => i.Quantidade)})
            .ToList();

        var ids = itens.Select(i => i.ProdutoId).ToList();
        var produtos = await _context.Produtos
            .Where(p => ids.Contains(p.Id))
            .ToDictionaryAsync(p => p.Id);

        // valida todos os itens antes de mexer em qualquer coisa
        foreach (var item in itens)
        {
            if (!produtos.TryGetValue(item.ProdutoId, out var produto))
                return BadRequest(new { mensagem = $"Produto {item.ProdutoId} nao encontrado"});
            
            if (produto.Estoque <item.Quantidade)
                return BadRequest(new
                {
                    mensagem = $"Estoque insuficiente para \"{produto.Nome}\". Disponivel: {produto.Estoque}"
                });
        }
        
        await using var transacao = await _context.Database.BeginTransactionAsync(); 

        var venda = new Venda
        {
            ClienteId = cliente.Id,
            DataVenda = DateTime.Now
        };

        foreach (var item in itens)
        {
            var produto = produtos[item.ProdutoId];

            produto.Estoque -= item.Quantidade;

            venda.Itens.Add(new ItemVenda
            {
                ProdutoId = produto.Id,
                Quantidade = item.Quantidade,
                PrecoUnitario = produto.Preco // o prec vem do banco, nunca do cliente
            });
        }

        venda.Total = venda.Itens.Sum(i => i.Quantidade * i.PrecoUnitario);

        _context.Vendas.Add(venda);
        await _context.SaveChangesAsync();

        await transacao.CommitAsync(); // se der erro antes daqui, o rollback e automatico

        var resposta = await _context.Vendas
            .Where(v => v.Id == venda.Id)
            .Select(ParaDto)
            .FirstAsync();
        
        return CreatedAtAction(nameof(GetById), new { id = venda.Id }, resposta);
    }

}