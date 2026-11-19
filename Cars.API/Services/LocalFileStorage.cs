using Cars.Application.Core;

namespace Cars.API.Services;

/// <summary>Zapisuje zdjęcia w wwwroot/uploads/cars. Rozwiązanie dydaktyczne, w produkcji zwykle zewnętrzny magazyn plików.</summary>
public class LocalFileStorage : IFileStorage
{
    private const string UrlPrefix = "/uploads/cars";
    private readonly string _directory;

    private readonly IHttpContextAccessor _httpContextAccessor;

    public LocalFileStorage(IWebHostEnvironment environment, IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
        var webRoot = environment.WebRootPath ?? Path.Combine(environment.ContentRootPath, "wwwroot");
        _directory = Path.Combine(webRoot, "uploads", "cars");
        Directory.CreateDirectory(_directory);
    }

    public async Task<string> SaveAsync(string storedFileName, Stream content, CancellationToken cancellationToken)
    {
        await using var file = File.Create(PathFor(storedFileName));
        await content.CopyToAsync(file, cancellationToken);

        // Pełny adres (schemat + host), żeby klient na innym originie (Vite) mógł wyświetlić zdjęcie.
        var request = _httpContextAccessor.HttpContext!.Request;
        return $"{request.Scheme}://{request.Host}{UrlPrefix}/{storedFileName}";
    }

    public void Delete(string storedFileName)
    {
        var path = PathFor(storedFileName);
        if (File.Exists(path))
            File.Delete(path);
    }

    // GetFileName odcina ewentualne ścieżki, więc zapis nie wyjdzie poza katalog uploadu.
    private string PathFor(string storedFileName) => Path.Combine(_directory, Path.GetFileName(storedFileName));
}
