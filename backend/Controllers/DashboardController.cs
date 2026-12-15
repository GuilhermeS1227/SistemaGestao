using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SistemaGestao.Data;
using SistemaGestao.DTOs;

namespace SistemaGestao.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _context;

    public DashboardController(AppDbContext context)
    {
        _context = context;
    }

    // GET api/dashboard
    [HttpGet]
    public async Task<ActionResult<DashboardDto>> Get()
    {
        var hoje = DateTime.Today;
        var inicioMes = new DateTime(hoje.Year, hoje.Month, 1);
        var inicioPeriodo = hoje.AddDays(-6);   // últimos 7 dias, contando hoje

        var dto = new DashboardDto
        {
            TotalClientes = await _context.Clientes.CountAsync(),
            TotalProdutos = await _context.Produtos.CountAsync(),
            TotalVendas = await _context.Vendas.CountAsync(),
            FaturamentoTotal = await _context.Vendas.SumAsync(v => v.Total),
            FaturamentoMes = await _context.Vendas
                .Where(v => v.DataVenda >= inicioMes)
                .SumAsync(v => v.Total)
        };

        // vendas dos últimos 7 dias (poucos registros, então agrupamos em memória)
        var vendasRecentes = await _context.Vendas
            .Where(v => v.DataVenda >= inicioPeriodo)
            .Select(v => new { v.DataVenda, v.Total })
            .ToListAsync();

        // um item para cada um dos 7 dias, mesmo os sem venda (ficam com zero)
        dto.VendasPorDia = Enumerable.Range(0, 7)
            .Select(i => inicioPeriodo.AddDays(i))
            .Select(dia =>
            {
                var doDia = vendasRecentes.Where(v => v.DataVenda.Date == dia).ToList();

                return new VendasPorDiaDto
                {
                    Data = dia.ToString("yyyy-MM-dd"),
                    QuantidadeVendas = doDia.Count,
                    Total = doDia.Sum(v => v.Total)
                };
            })
            .ToList();

        // 5 produtos que mais venderam (em quantidade)
        dto.ProdutosMaisVendidos = await _context.ItensVenda
            .GroupBy(i => new { i.ProdutoId, i.Produto!.Nome })
            .Select(g => new ProdutoMaisVendidoDto
            {
                ProdutoId = g.Key.ProdutoId,
                Nome = g.Key.Nome,
                QuantidadeVendida = g.Sum(i => i.Quantidade),
                Faturamento = g.Sum(i => i.Quantidade * i.PrecoUnitario)
            })
            .OrderByDescending(p => p.QuantidadeVendida)
            .Take(5)
            .ToListAsync();

        return dto;
    }
}