using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using MediatR;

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

        public Handler(DataContext context) => _context = context;

        public async Task Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await _context.Cars.FindAsync([request.Id], cancellationToken)
                      ?? throw new NotFoundException(nameof(Car), request.Id);

            _context.Cars.Remove(car);
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
