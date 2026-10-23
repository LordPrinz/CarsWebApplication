using Cars.Application.Core;
using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using MediatR;

namespace Cars.Application.Cars;

public class Edit
{
    public class Command : IRequest
    {
        public required Guid Id { get; init; }
        public required Car Car { get; init; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Id).NotEmpty();
            RuleFor(x => x.Car).NotNull().SetValidator(new CarValidator());
        }
    }

    public class Handler : IRequestHandler<Command>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task Handle(Command request, CancellationToken cancellationToken)
        {
            var car = await _context.Cars.FindAsync([request.Id], cancellationToken)
                      ?? throw new NotFoundException(nameof(Car), request.Id);

            // Id pochodzi z adresu URL - ewentualne Id w body jest ignorowane.
            car.Brand = request.Car.Brand;
            car.Model = request.Car.Model;
            car.DoorsNumber = request.Car.DoorsNumber;
            car.LuggageCapacity = request.Car.LuggageCapacity;
            car.EngineCapacity = request.Car.EngineCapacity;
            car.FuelType = request.Car.FuelType;
            car.ProductionDate = request.Car.ProductionDate;
            car.AverageFuelConsumption = request.Car.AverageFuelConsumption;
            car.BodyType = request.Car.BodyType;

            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
