using Cars.Domain;
using FluentValidation;

namespace Cars.Application.Cars;

public class CarValidator : AbstractValidator<Car>
{
    public CarValidator()
    {
        RuleFor(x => x.Brand)
            .NotEmpty().WithMessage("Brand is required.")
            .MaximumLength(50).WithMessage("Brand must not exceed 50 characters.");

        RuleFor(x => x.Model)
            .NotEmpty().WithMessage("Model is required.")
            .MaximumLength(50).WithMessage("Model must not exceed 50 characters.");

        RuleFor(x => x.DoorsNumber)
            .InclusiveBetween(2, 5).WithMessage("Doors number must be between 2 and 5.");

        RuleFor(x => x.LuggageCapacity)
            .GreaterThanOrEqualTo(0).WithMessage("Luggage capacity cannot be negative.");

        RuleFor(x => x.EngineCapacity)
            .GreaterThan(0).WithMessage("Engine capacity must be greater than 0.");

        RuleFor(x => x.FuelType)
            .IsInEnum().WithMessage("Fuel type has an invalid value.");

        RuleFor(x => x.BodyType)
            .IsInEnum().WithMessage("Body type has an invalid value.");

        // Porównanie w UTC, żeby data z dowolną strefą czasową była oceniana poprawnie.
        RuleFor(x => x.ProductionDate)
            .NotEmpty().WithMessage("Production date is required.")
            .Must(date => date.ToUniversalTime() <= DateTime.UtcNow)
            .WithMessage("Production date cannot be in the future.");

        RuleFor(x => x.AverageFuelConsumption)
            .GreaterThan(0).WithMessage("Average fuel consumption must be greater than 0.");
    }
}
