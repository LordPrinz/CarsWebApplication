using Microsoft.AspNetCore.Identity;

namespace Cars.Infrastructure;

public class AppUser : IdentityUser
{
    public string? DisplayName { get; set; }
}
