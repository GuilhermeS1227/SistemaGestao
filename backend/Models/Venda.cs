using System.ComponentModel.DataAnnotations.Schema;

namespace SistemaGestao.Models;

[Table("vendas")]
public class Venda
{
    [Column("id")]
    public int Id { get; set; }
    
    [Column("cliente_id")]
    public int ClienteId { get; set; }
    public Cliente? Cliente { get; set; }
    
    [Column("data_venda")]
    public DateTime DataVenda { get; set; }
    
    [Column("total", TypeName = "decimal(10,2)")]
    public decimal Total { get; set; }

    public List<ItemVenda> Itens { get; set; } = new();
}