using Cars.Domain;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.Cars;

public class GetCarList
{
    public class Query : IRequest<List<Car>> { }

    public class Handler : IRequestHandler<Query, List<Car>>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task<List<Car>> Handle(Query request, CancellationToken cancellationToken)
        {
            return await _context.Cars
                .AsNoTracking()
                .OrderBy(c => c.Brand)
                .ThenBy(c => c.Model)
                .ToListAsync(cancellationToken);
        }
    }
}
