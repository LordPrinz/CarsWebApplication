using Cars.Domain;
using Microsoft.EntityFrameworkCore;

namespace Cars.Infrastructure;

public class DataContext : DbContext
{
    public DataContext(DbContextOptions<DataContext> options)
        : base(options)
    {
    }

    public DbSet<Car> Cars { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Enumy zapisujemy w bazie jako tekst ("Petrol", "Sedan"),
        // dzięki czemu istniejące dane i schemat bazy pozostają bez zmian.
        modelBuilder.Entity<Car>(car =>
        {
            car.Property(c => c.FuelType).HasConversion<string>();
            car.Property(c => c.BodyType).HasConversion<string>();
        });
    }
}
