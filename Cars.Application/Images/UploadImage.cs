using Cars.Application.Cars;
using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Images;

public class UploadImage
{
    public const long MaxSizeBytes = 5 * 1024 * 1024;

    // Dozwolone typy: rozszerzenie -> typ MIME.
    private static readonly Dictionary<string, string> AllowedTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp"
    };

    public class Command : IRequest<CarImageDto>
    {
        public required Guid CarId { get; init; }
        public required string FileName { get; init; }
        public required string ContentType { get; init; }
        public required long Length { get; init; }
        public required Stream Content { get; init; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Length)
                .GreaterThan(0).WithMessage("File is empty.")
                .LessThanOrEqualTo(MaxSizeBytes).WithMessage("File must not exceed 5 MB.");

            RuleFor(x => x.FileName)
                .Must(name => AllowedTypes.ContainsKey(Path.GetExtension(name)))
                .WithMessage("Allowed file types: .jpg, .jpeg, .png, .webp.");

            RuleFor(x => x.ContentType)
                .Must(type => AllowedTypes.ContainsValue(type.ToLowerInvariant()))
                .WithMessage("Allowed content types: image/jpeg, image/png, image/webp.");
        }
    }

    public class Handler : IRequestHandler<Command, CarImageDto>
    {
        private readonly DataContext _context;
        private readonly IFileStorage _storage;

        public Handler(DataContext context, IFileStorage storage)
        {
            _context = context;
            _storage = storage;
        }

        public async Task<CarImageDto> Handle(Command request, CancellationToken cancellationToken)
        {
            var hasCar = await _context.Cars.AnyAsync(c => c.Id == request.CarId, cancellationToken);
            if (!hasCar)
                throw new NotFoundException(nameof(Car), request.CarId);

            var extension = Path.GetExtension(request.FileName).ToLowerInvariant();
            if (!await HasImageSignatureAsync(request.Content, extension, cancellationToken))
                throw new ValidationException([
                    new FluentValidation.Results.ValidationFailure("File",
                        "File content does not match an image of the declared type.")
                ]);

            // Nazwę nadaje serwer (Guid), więc nazwa od klienta nie trafia na dysk (path traversal, kolizje).
            var imageId = Guid.NewGuid();
            var storedName = $"{imageId}{extension}";
            var url = await _storage.SaveAsync(storedName, request.Content, cancellationToken);

            var isFirst = !await _context.CarImages.AnyAsync(i => i.CarId == request.CarId, cancellationToken);

            var image = new CarImage
            {
                Id = imageId,
                CarId = request.CarId,
                StoredFileName = storedName,
                Url = url,
                OriginalFileName = Path.GetFileName(request.FileName),
                ContentType = AllowedTypes[extension],
                Size = request.Length,
                // Pierwsze zdjęcie samochodu jest automatycznie główne.
                IsMain = isFirst,
                UploadedAt = DateTime.UtcNow
            };

            try
            {
                _context.CarImages.Add(image);
                await _context.SaveChangesAsync(cancellationToken);
            }
            catch
            {
                _storage.Delete(storedName);
                throw;
            }

            return image.ToDto();
        }

        // Sprawdza nagłówek pliku, bo rozszerzenie i Content-Type pochodzą od klienta.
        private static async Task<bool> HasImageSignatureAsync(Stream stream, string extension, CancellationToken ct)
        {
            var header = new byte[12];
            var read = 0;
            while (read < header.Length)
            {
                var n = await stream.ReadAsync(header.AsMemory(read), ct);
                if (n == 0) break;
                read += n;
            }

            if (stream.CanSeek)
                stream.Position = 0;

            if (read < 12) return false;

            return extension switch
            {
                ".jpg" or ".jpeg" => header[0] == 0xFF && header[1] == 0xD8 && header[2] == 0xFF,
                ".png" => header.AsSpan(0, 8).SequenceEqual(new byte[] { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A }),
                ".webp" => header.AsSpan(0, 4).SequenceEqual("RIFF"u8) && header.AsSpan(8, 4).SequenceEqual("WEBP"u8),
                _ => false
            };
        }
    }
}
