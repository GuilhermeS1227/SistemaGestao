using System.ComponentModel.DataAnnotations;

namespace SistemaGestao.DTOs;

// ---- ENTRADA ----
public class VendaCreateDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Informe o cliente")]
    public int ClienteId { get; set; }

    [MinLength(1, ErrorMessage = "A venda precisa ter pelo menos um item")]
    public List<ItemVendaCreateDto> Itens { get; set; } = new();

}

public class ItemVendaCreateDto
{
    [Range(1, int.MaxValue)]
    public int ProdutoId { get; set; }
    
    [Range(1, int.MaxValue, ErrorMessage = "A quantidade deve ser pelo menos 1")]
    public int Quantidade { get; set; }

}

// ---- SAIDA ----
public class VendaResponseDto
{
    public int Id { get; set; }
    public int ClienteId { get; set; }
    public string ClienteNome { get; set; } = string.Empty;
    public DateTime DataVenda { get; set; }
    public decimal Total { get; set; }
    public List<ItemVendaResponseDto> Itens { get; set; } = new();
}

public class ItemVendaResponseDto
{
    public int ProdutoId { get; set; }
    public string ProdutoNome { get; set; } = string.Empty;
    public int Quantidade { get; set; }
    public decimal PrecoUnitario { get; set; }
    public decimal Subtotal { get; set; }
}