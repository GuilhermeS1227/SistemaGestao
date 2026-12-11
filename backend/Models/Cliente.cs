using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SistemaGestao.Models;

[Table("clientes")]
public class Cliente
{
    [Column("id")]
    public int Id { get; set; }

    [Column("nome")]
    [Required, StringLength(100)]
    public string Nome { get; set; } = string.Empty;

    [Column("email")]
    public string? Email { get; set; }

    [Column("telefone")]
    public string? Telefone { get; set; }

    [Column("cep")]
    public string? Cep { get; set; }

    [Column("endereco")]
    public string? Endereco { get; set; }

    [Column("cidade")]
    public string? Cidade { get; set; }

    [Column("estado")]
    public string? Estado { get; set; }
    
    [Column("criado_em")]
    public DateTime CriadoEm { get; set; }
}