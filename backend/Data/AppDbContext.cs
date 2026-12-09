using Microsoft.EntityFrameworkCore;
using SistemaGestao.Models;

namespace SistemaGestao.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    
    public DbSet<cliente> Clientes => Set<cliente>();
}