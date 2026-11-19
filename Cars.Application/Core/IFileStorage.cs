namespace Cars.Application.Core;

/// <summary>Zapis plików zdjęć. Implementacja (dysk, wwwroot) leży w warstwie API.</summary>
public interface IFileStorage
{
    /// <summary>Zapisuje plik i zwraca jego publiczny adres URL.</summary>
    Task<string> SaveAsync(string storedFileName, Stream content, CancellationToken cancellationToken);

    void Delete(string storedFileName);
}
