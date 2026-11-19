namespace Cars.Domain;

public class CarImage
{
    public Guid Id { get; set; }

    public Guid CarId { get; set; }
    public Car Car { get; set; } = null!;

    // Nazwa pliku na dysku (wwwroot/uploads/cars) i publiczny adres URL zdjęcia.
    public string StoredFileName { get; set; } = "";
    public string Url { get; set; } = "";

    public string OriginalFileName { get; set; } = "";
    public string ContentType { get; set; } = "";
    public long Size { get; set; }

    public bool IsMain { get; set; }
    public DateTime UploadedAt { get; set; }
}
