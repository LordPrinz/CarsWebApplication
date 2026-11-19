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
        public required CarRequest Car { get; init; }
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

            // Id pochodzi z adresu URL. Id przesłane w body jest ignorowane.
            request.Car.ApplyTo(car);

            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
