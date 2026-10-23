using Cars.Application.Core;
using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Cars.API.Middleware;

/// <summary>
/// Zamienia wyjątki z warstwy Application na odpowiedzi HTTP w formacie
/// ProblemDetails (RFC 9457): ValidationException -> 400, NotFoundException -> 404.
/// </summary>
public class ExceptionHandler : IExceptionHandler
{
    private readonly IProblemDetailsService _problemDetailsService;

    public ExceptionHandler(IProblemDetailsService problemDetailsService)
    {
        _problemDetailsService = problemDetailsService;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        ProblemDetails? problem = exception switch
        {
            ValidationException validation => new ValidationProblemDetails(
                validation.Errors
                    .GroupBy(e => e.PropertyName)
                    .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).Distinct().ToArray()))
            {
                Title = "Validation error",
                Status = StatusCodes.Status400BadRequest
            },
            NotFoundException notFound => new ProblemDetails
            {
                Title = "Not found",
                Detail = notFound.Message,
                Status = StatusCodes.Status404NotFound
            },
            _ => null
        };

        // Pozostałe wyjątki obsłuży domyślny mechanizm (500 Internal Server Error).
        if (problem is null)
            return false;

        httpContext.Response.StatusCode = problem.Status!.Value;

        return await _problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = problem,
            Exception = exception
        });
    }
}
