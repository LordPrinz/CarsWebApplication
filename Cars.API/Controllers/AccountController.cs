using System.Net;
using System.Text;
using Cars.API.Services;
using Cars.Application.Account;
using Cars.Domain;
using Cars.Infrastructure;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.WebUtilities;

namespace Cars.API.Controllers;

public class AccountController : BaseApiController
{
    private readonly UserManager<AppUser> _userManager;
    private readonly TokenService _tokenService;
    private readonly IEmailService _emailService;
    private readonly IConfiguration _configuration;

    public AccountController(
        UserManager<AppUser> userManager,
        TokenService tokenService,
        IEmailService emailService,
        IConfiguration configuration)
    {
        _userManager = userManager;
        _tokenService = tokenService;
        _emailService = emailService;
        _configuration = configuration;
    }

    [HttpPost("register")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register(
        RegisterDto dto, IValidator<RegisterDto> validator, CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(dto, cancellationToken);

        var user = new AppUser { UserName = dto.UserName, Email = dto.Email, DisplayName = dto.UserName };
        var result = await _userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
            return IdentityProblem(result);

        await _userManager.AddToRoleAsync(user, Roles.User);

        var token = Encode(await _userManager.GenerateEmailConfirmationTokenAsync(user));
        var link = $"{ClientBaseUrl}/confirm-email?userId={Uri.EscapeDataString(user.Id)}&token={token}";
        await _emailService.SendAsync(
            dto.Email,
            "Potwierdź adres e-mail w aplikacji Cars",
            $"<p>Witaj {WebUtility.HtmlEncode(dto.UserName)},</p>" +
            $"<p>aby aktywować konto, <a href=\"{link}\">potwierdź adres e-mail</a>.</p>",
            cancellationToken);

        return NoContent();
    }

    [HttpPost("confirm-email")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ConfirmEmail(
        ConfirmEmailDto dto, IValidator<ConfirmEmailDto> validator, CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(dto, cancellationToken);

        var user = await _userManager.FindByIdAsync(dto.UserId);
        if (user is null)
            return InvalidTokenProblem();

        var result = await _userManager.ConfirmEmailAsync(user, Decode(dto.Token));
        return result.Succeeded ? NoContent() : InvalidTokenProblem();
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserDto>> Login(
        LoginDto dto, IValidator<LoginDto> validator, CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(dto, cancellationToken);

        var user = await _userManager.FindByEmailAsync(dto.Email);

        // Ten sam komunikat dla złego e-maila i złego hasła, żeby nie ujawniać, które konta istnieją.
        if (user is null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            return Unauthorized(new ProblemDetails
            {
                Title = "Unauthorized",
                Detail = "Nieprawidłowy e-mail lub hasło.",
                Status = StatusCodes.Status401Unauthorized
            });

        if (!user.EmailConfirmed)
            return Unauthorized(new ProblemDetails
            {
                Title = "Email not confirmed",
                Detail = "Adres e-mail nie został potwierdzony.",
                Status = StatusCodes.Status401Unauthorized
            });

        return await CreateUserDto(user, withToken: true);
    }

    [HttpGet("current")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<UserDto>> Current()
    {
        var user = await _userManager.GetUserAsync(User);
        if (user is null)
            return Unauthorized();

        return await CreateUserDto(user, withToken: false);
    }

    [HttpPost("forgot-password")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> ForgotPassword(
        ForgotPasswordDto dto, IValidator<ForgotPasswordDto> validator, CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(dto, cancellationToken);

        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user is not null && user.EmailConfirmed)
        {
            var token = Encode(await _userManager.GeneratePasswordResetTokenAsync(user));
            var link = $"{ClientBaseUrl}/reset-password?email={Uri.EscapeDataString(dto.Email)}&token={token}";
            await _emailService.SendAsync(
                dto.Email,
                "Reset hasła w aplikacji Cars",
                $"<p>Aby ustawić nowe hasło, <a href=\"{link}\">kliknij tutaj</a>.</p>" +
                "<p>Jeśli to nie Ty prosiłeś o reset, zignoruj tę wiadomość.</p>",
                cancellationToken);
        }

        // Odpowiedź jest zawsze taka sama, więc nie da się sprawdzić, czy konto istnieje.
        return NoContent();
    }

    [HttpPost("reset-password")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ResetPassword(
        ResetPasswordDto dto, IValidator<ResetPasswordDto> validator, CancellationToken cancellationToken)
    {
        await validator.ValidateAndThrowAsync(dto, cancellationToken);

        var user = await _userManager.FindByEmailAsync(dto.Email);
        if (user is null)
            return InvalidTokenProblem();

        var result = await _userManager.ResetPasswordAsync(user, Decode(dto.Token), dto.NewPassword);
        return result.Succeeded ? NoContent() : IdentityProblem(result);
    }

    private string ClientBaseUrl =>
        (_configuration["Client:BaseUrl"] ?? "http://localhost:5173").TrimEnd('/');

    private async Task<UserDto> CreateUserDto(AppUser user, bool withToken)
    {
        var roles = (await _userManager.GetRolesAsync(user)).ToArray();
        var token = withToken ? _tokenService.CreateToken(user, roles) : null;

        return new UserDto(user.Id, user.Email!, user.UserName!, roles, token);
    }

    // Tokeny Identity zawierają znaki specjalne, więc w linku przesyłamy je jako Base64Url.
    private static string Encode(string token) =>
        WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));

    private static string Decode(string token)
    {
        try
        {
            return Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(token));
        }
        catch (FormatException)
        {
            return "";
        }
    }

    private ObjectResult InvalidTokenProblem() =>
        Problem(
            title: "Invalid token",
            detail: "Link jest nieprawidłowy lub wygasł.",
            statusCode: StatusCodes.Status400BadRequest);

    private BadRequestObjectResult IdentityProblem(IdentityResult result)
    {
        var errors = result.Errors
            .GroupBy(e => e.Code)
            .ToDictionary(g => g.Key, g => g.Select(e => e.Description).ToArray());

        return BadRequest(new ValidationProblemDetails(errors)
        {
            Title = "Validation error",
            Status = StatusCodes.Status400BadRequest
        });
    }
}
