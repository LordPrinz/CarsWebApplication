using Cars.Domain;
using Microsoft.AspNetCore.Identity;

namespace Cars.Infrastructure;

public static class IdentitySeed
{
    /// <summary>
    /// Tworzy role User i Admin oraz, jeśli podano dane, konto administratora.
    /// Dane administratora pochodzą z User Secrets, a nie z kodu.
    /// </summary>
    public static async Task InitializeAsync(
        RoleManager<IdentityRole> roleManager,
        UserManager<AppUser> userManager,
        string? adminEmail,
        string? adminPassword)
    {
        foreach (var role in new[] { Roles.User, Roles.Admin })
        {
            if (!await roleManager.RoleExistsAsync(role))
                await roleManager.CreateAsync(new IdentityRole(role));
        }

        if (string.IsNullOrWhiteSpace(adminEmail) || string.IsNullOrWhiteSpace(adminPassword))
            return;

        if (await userManager.FindByEmailAsync(adminEmail) is not null)
            return;

        var admin = new AppUser
        {
            UserName = adminEmail,
            Email = adminEmail,
            DisplayName = "Administrator",
            EmailConfirmed = true
        };

        var result = await userManager.CreateAsync(admin, adminPassword);
        if (!result.Succeeded)
            throw new InvalidOperationException(
                "Nie udało się utworzyć konta administratora: " +
                string.Join("; ", result.Errors.Select(e => e.Description)));

        await userManager.AddToRolesAsync(admin, [Roles.User, Roles.Admin]);
    }
}
