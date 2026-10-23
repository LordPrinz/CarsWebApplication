using Cars.Domain;
using Microsoft.EntityFrameworkCore;

namespace Cars.Infrastructure;

public class Seed
{
    public static async Task InitializeAsync(DataContext context)
    {
        if (await context.Cars.AnyAsync())
            return;

        var cars = new List<Car>
        {
            new Car
            {
                Id = Guid.NewGuid(),
                Brand = "BMW",
                Model = "320i",
                DoorsNumber = 4,
                LuggageCapacity = 480,
                EngineCapacity = 1998,
                FuelType = FuelType.Petrol,
                ProductionDate = new DateTime(2020, 5, 10),
                AverageFuelConsumption = 6.5,
                BodyType = BodyType.Sedan
            },
            new Car
            {
                Id = Guid.NewGuid(),
                Brand = "Audi",
                Model = "A4",
                DoorsNumber = 4,
                LuggageCapacity = 460,
                EngineCapacity = 1968,
                FuelType = FuelType.Diesel,
                ProductionDate = new DateTime(2021, 3, 15),
                AverageFuelConsumption = 5.4,
                BodyType = BodyType.Sedan
            },
            new Car
            {
                Id = Guid.NewGuid(),
                Brand = "Toyota",
                Model = "Corolla",
                DoorsNumber = 5,
                LuggageCapacity = 361,
                EngineCapacity = 1798,
                FuelType = FuelType.Hybrid,
                ProductionDate = new DateTime(2022, 7, 20),
                AverageFuelConsumption = 4.5,
                BodyType = BodyType.Hatchback
            }
        };

        context.Cars.AddRange(cars);
        await context.SaveChangesAsync();
    }
}