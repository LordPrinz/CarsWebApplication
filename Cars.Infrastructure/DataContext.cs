using Cars.Domain;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Cars.Infrastructure;

public class DataContext : IdentityDbContext<AppUser>
{
    public DataContext(DbContextOptions<DataContext> options)
        : base(options)
    {
    }

    public DbSet<Car> Cars { get; set; }
    public DbSet<Equipment> Equipment { get; set; }
    public DbSet<CarImage> CarImages { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Tabele Identity (użytkownicy, role) konfiguruje klasa bazowa.
        base.OnModelCreating(modelBuilder);

        // Enumy zapisujemy w bazie jako tekst ("Petrol", "Sedan"),
        // dzięki czemu istniejące dane i schemat bazy pozostają bez zmian.
        modelBuilder.Entity<Car>(car =>
        {
            car.Property(c => c.FuelType).HasConversion<string>();
            car.Property(c => c.BodyType).HasConversion<string>();

            // Relacja N:M bez jawnej encji pośredniej: EF Core sam utworzy tabelę łączącą.
            car.HasMany(c => c.Equipment)
                .WithMany(e => e.Cars);

            // Relacja 1:N: usunięcie samochodu usuwa też jego zdjęcia.
            car.HasMany(c => c.Images)
                .WithOne(i => i.Car)
                .HasForeignKey(i => i.CarId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Equipment>(equipment =>
        {
            equipment.Property(e => e.Name).HasMaxLength(100).IsRequired();
            equipment.HasIndex(e => e.Name).IsUnique();

            // Dane początkowe trafiają do migracji (InsertData), a nie do kodu startowego.
            equipment.HasData(
                new Equipment { Id = 1, Name = "ABS" },
                new Equipment { Id = 2, Name = "ESP" },
                new Equipment { Id = 3, Name = "Klimatyzacja" },
                new Equipment { Id = 4, Name = "Tempomat" },
                new Equipment { Id = 5, Name = "Kamera cofania" });
        });

        modelBuilder.Entity<CarImage>(image =>
        {
            image.Property(i => i.StoredFileName).HasMaxLength(100).IsRequired();
            image.Property(i => i.Url).HasMaxLength(500).IsRequired();
            image.Property(i => i.OriginalFileName).HasMaxLength(255);
            image.Property(i => i.ContentType).HasMaxLength(100);
        });
    }
}
