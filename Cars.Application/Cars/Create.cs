using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using MediatR;

namespace Cars.Application.Cars;

public class Create
{
    public class Command : IRequest<CarDto>
    {
        public required CarRequest Car { get; init; }
    }

    public class CommandValidator : AbstractValidator<Command>
    {
        public CommandValidator()
        {
            RuleFor(x => x.Car).NotNull().SetValidator(new CarValidator());
        }
    }

    public class Handler : IRequestHandler<Command, CarDto>
    {
        private readonly DataContext _context;

        public Handler(DataContext context) => _context = context;

        public async Task<CarDto> Handle(Command request, CancellationToken cancellationToken)
        {
            var car = new Car { Id = Guid.NewGuid() };
            request.Car.ApplyTo(car);

            _context.Cars.Add(car);
            await _context.SaveChangesAsync(cancellationToken);

            return car.ToDto();
        }
    }
}
