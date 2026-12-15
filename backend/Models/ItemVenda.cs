using System.ComponentModel.DataAnnotations.Schema;

namespace SistemaGestao.Models;

[Table("itens_venda")]
public class ItemVenda
{
    [Column("id")]
    public int Id { get; set; }
    
    [Column("venda_id")]
    public int VendaId { get; set; }
    public Venda? Venda { get; set;}

    [Column("produto_id")]
    public int ProdutoId { get; set; }
    public Produto? Produto { get; set; }
    
    [Column("quantidade")]
    public int Quantidade { get; set; }

    [Column("preco_unitario", TypeName = "decimal(10,2)")]
    public decimal PrecoUnitario { get; set; }
}