using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cars.Application.EquipmentItems;

/// <summary>Zastępuje całą listę wyposażenia samochodu listą wskazanych identyfikatorów.</summary>
public class SetCarEquipment
{
    public class Command : IRequest
    {
        public required Guid CarId { get; init; }
        public required List<int> EquipmentIds { get; init; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.EquipmentIds).NotNull().WithMessage("Equipment ids are required.");
        }
    }

    public class Handler : IRequestHandler<Command>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await _context.Cars
                          .Include(c => c.Equipment)
                          .FirstOrDefaultAsync(c => c.Id == request.CarId, cancellationToken)
                      ?? throw new NotFoundException(nameof(Car), request.CarId);

            var ids = request.EquipmentIds.Distinct().ToList();
            var equipment = await _context.Equipment
                .Where(e => ids.Contains(e.Id))
                .ToListAsync(cancellationToken);

            var missing = ids.Except(equipment.Select(e => e.Id)).ToList();
            if (missing.Count > 0)
                throw new ValidationException([
                    new ValidationFailure(nameof(request.EquipmentIds),
                        $"Unknown equipment ids: {string.Join(", ", missing)}.")
                ]);

            // EF Core porówna kolekcje i doda lub usunie tylko wiersze tabeli łączącej, które się zmieniły.
            car.Equipment.Clear();
            car.Equipment.AddRange(equipment);

            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
