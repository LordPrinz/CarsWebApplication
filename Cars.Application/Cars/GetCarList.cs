using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class GetCarList
{
    public class Query : IRequest<List<CarDto>> { }

    public class Handler : IRequestHandler<Query, List<CarDto>>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task<List<CarDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            var cars = await _context.Cars
                .AsNoTracking()
                .AsSplitQuery()
                .Include(c => c.Equipment)
                .Include(c => c.Images)
                .OrderBy(c => c.Brand)
                .ThenBy(c => c.Model)
                .ToListAsync(cancellationToken);

            return cars.Select(c => c.ToDto()).ToList();
        }
    }
}
