using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class Delete
{
    public class Command : IRequest
    {
        public required Guid Id { get; init; }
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
            var car = await _context.Cars
                          .Include(c => c.Images)
                          .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken)
                      ?? throw new NotFoundException(nameof(Car), request.Id);

            _context.Cars.Remove(car);
            await _context.SaveChangesAsync(cancellationToken);

            // Wiersze zdjęć usuwa kaskada w bazie, pliki trzeba usunąć z dysku.
            foreach (var image in car.Images)
                _storage.Delete(image.StoredFileName);
        }
    }
}
