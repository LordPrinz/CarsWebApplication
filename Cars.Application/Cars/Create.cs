using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using MediatR;

namespace Cars.Application.Cars;

public class Create
{
    public class Command : IRequest<Car>
    {
        public required Car Car { get; init; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Car).NotNull().SetValidator(new CarValidator());
        }
    }

    public class Handler : IRequestHandler<Command, Car>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task<Car> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = request.Car;
            car.Id = Guid.NewGuid();

            _context.Cars.Add(car);
            await _context.SaveChangesAsync(cancellationToken);

            return car;
        }
    }
}
