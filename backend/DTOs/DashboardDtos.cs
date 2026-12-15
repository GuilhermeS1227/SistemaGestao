namespace SistemaGestao.DTOs;

public class DashboardDto
{
    public int TotalClientes { get; set; }
    public int TotalProdutos { get; set; }
    public int TotalVendas { get; set; }
    public decimal FaturamentoTotal { get; set; }
    public decimal FaturamentoMes { get; set; }
    public List<VendasPorDiaDto> VendasPorDia { get; set; } = new();
    public List<ProdutoMaisVendidoDto> ProdutosMaisVendidos { get; set; } = new();
}

public class VendasPorDiaDto
{
    public string Data { get; set; } = string.Empty;   // formato "2026-12-14"
    public int QuantidadeVendas { get; set; }
    public decimal Total { get; set; }
}

public class ProdutoMaisVendidoDto
{
    public int ProdutoId { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int QuantidadeVendida { get; set; }
    public decimal Faturamento { get; set; }
}