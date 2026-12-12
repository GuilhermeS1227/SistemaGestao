using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SistemaGestao.Models;

[Table("produtos")]
public class Produto
{
    [Column("id")]
    public int Id { get; set; }
    
    [Column("nome")]
    public string Nome { get; set; } = string.Empty;

    [Column("descricao")]
    public string? descricao { get; set; }

    [Column("preco", TypeName = "decimal(10,2)")]
    [Range(0.01, 9999999.99)]
    public decimal Preco { get; set; }
    
    [Column("estoque")]
    [Range(0, int.MaxValue)]
    public int Estoque { get; set; }

    [Column("imagem_url")]
    public string? ImagemUrl { get; set; }
    
    [Column("criado_em")]
    public DateTime CriadoEm { get; set; }
}