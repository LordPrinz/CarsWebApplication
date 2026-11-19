using Cars.Domain;

namespace Cars.Application.Cars;

/// <summary>Dane samochodu przyjmowane przez POST i PUT (bez relacji i bez Id).</summary>
public class CarRequest
{
    public string Brand { get; set; } = "";
    public string Model { get; set; } = "";
    public int DoorsNumber { get; set; }
    public int LuggageCapacity { get; set; }
    public int EngineCapacity { get; set; }
    public FuelType FuelType { get; set; }
    public DateTime ProductionDate { get; set; }
    public double AverageFuelConsumption { get; set; }
    public BodyType BodyType { get; set; }
}

public record EquipmentDto(int Id, string Name);

public record CarImageDto(
    Guid Id,
    string Url,
    string OriginalFileName,
    string ContentType,
    long Size,
    bool IsMain,
    DateTime UploadedAt);

public record CarDto(
    Guid Id,
    string Brand,
    string Model,
    int DoorsNumber,
    int LuggageCapacity,
    int EngineCapacity,
    FuelType FuelType,
    DateTime ProductionDate,
    double AverageFuelConsumption,
    BodyType BodyType,
    List<EquipmentDto> Equipment,
    List<CarImageDto> Images);

public static class CarMapper
{
    public static CarDto ToDto(this Car car) => new(
        car.Id,
        car.Brand,
        car.Model,
        car.DoorsNumber,
        car.LuggageCapacity,
        car.EngineCapacity,
        car.FuelType,
        car.ProductionDate,
        car.AverageFuelConsumption,
        car.BodyType,
        car.Equipment.OrderBy(e => e.Name).Select(e => e.ToDto()).ToList(),
        // Zdjęcie główne jako pierwsze, pozostałe według daty dodania.
        car.Images.OrderByDescending(i => i.IsMain).ThenBy(i => i.UploadedAt).Select(i => i.ToDto()).ToList());

    public static EquipmentDto ToDto(this Equipment equipment) => new(equipment.Id, equipment.Name);

    public static CarImageDto ToDto(this CarImage image) => new(
        image.Id, image.Url, image.OriginalFileName, image.ContentType, image.Size, image.IsMain, image.UploadedAt);

    public static void ApplyTo(this CarRequest request, Car car)
    {
        car.Brand = request.Brand;
        car.Model = request.Model;
        car.DoorsNumber = request.DoorsNumber;
        car.LuggageCapacity = request.LuggageCapacity;
        car.EngineCapacity = request.EngineCapacity;
        car.FuelType = request.FuelType;
        car.ProductionDate = request.ProductionDate;
        car.AverageFuelConsumption = request.AverageFuelConsumption;
        car.BodyType = request.BodyType;
    }
}
