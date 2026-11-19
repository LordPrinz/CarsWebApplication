using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Images;

public class DeleteImage
{
    public class Command : IRequest
    {
        public required Guid CarId { get; init; }
        public required Guid ImageId { get; init; }
    }

    public class Handler : IRequestHandler<Command>
    {
        private readonly DataContext _context;
        private readonly IFileStorage _storage;

        public Handler(DataContext context, IFileStorage storage)
        {
            _context = context;
            _storage = storage;
        }

        public async Task Handle(Command request, CancellationToken cancellationToken)
        {
            // Zdjęcie musi należeć do samochodu z adresu URL.
            var image = await _context.CarImages
                            .FirstOrDefaultAsync(i => i.Id == request.ImageId && i.CarId == request.CarId, cancellationToken)
                        ?? throw new NotFoundException(nameof(CarImage), request.ImageId);

            _context.CarImages.Remove(image);

            // Po usunięciu zdjęcia głównego kolejne (najstarsze) zostaje głównym.
            if (image.IsMain)
            {
                var next = await _context.CarImages
                    .Where(i => i.CarId == request.CarId && i.Id != image.Id)
                    .OrderBy(i => i.UploadedAt)
                    .FirstOrDefaultAsync(cancellationToken);
                if (next is not null)
                    next.IsMain = true;
            }

            await _context.SaveChangesAsync(cancellationToken);
            _storage.Delete(image.StoredFileName);
        }
    }
}
