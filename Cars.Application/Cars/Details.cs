using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class Details
{
    public class Query : IRequest<CarDto>
    {
        public required Guid Id { get; init; }
    }

    public class Handler : IRequestHandler<Query, CarDto>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task<CarDto> Handle(Query request, CancellationToken cancellationToken)
        {
            var car = await _context.Cars
                .AsNoTracking()
                .AsSplitQuery()
                .Include(c => c.Equipment)
                .Include(c => c.Images)
                .FirstOrDefaultAsync(c => c.Id == request.Id, cancellationToken);

            return (car ?? throw new NotFoundException(nameof(Car), request.Id)).ToDto();
        }
    }
}
