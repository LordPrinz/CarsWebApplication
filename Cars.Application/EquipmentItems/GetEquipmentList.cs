using Cars.Application.Cars;
using Cars.Infrastructure;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.EquipmentItems;

public class GetEquipmentList
{
    public class Query : IRequest<List<EquipmentDto>> { }

    public class Handler : IRequestHandler<Query, List<EquipmentDto>>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task<List<EquipmentDto>> Handle(Query request, CancellationToken cancellationToken)
        {
            return await _context.Equipment
                .AsNoTracking()
                .OrderBy(e => e.Name)
                .Select(e => new EquipmentDto(e.Id, e.Name))
                .ToListAsync(cancellationToken);
        }
    }
}
