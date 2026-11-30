using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using HotelManagement.Application.Common.PhoneNumbers;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Infrastructure.Data;
using HotelManagement.Infrastructure.Identity;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Web.Endpoints;

public class Users : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapIdentityApi<ApplicationUser>();

        groupBuilder.MapGet(GetCurrentUser, "me")
            .RequireAuthorization();

        groupBuilder.MapPost(RegisterCustomer, "register-customer")
            .AllowAnonymous();

        groupBuilder.MapGet(GetReceptionists, "staff")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator));

        groupBuilder.MapGet(GetReceptionistById, "staff/{id}")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator))
            .Produces(StatusCodes.Status404NotFound);

        groupBuilder.MapPost(CreateReceptionist, "staff")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Administrator))
            .Produces(StatusCodes.Status400BadRequest);

        groupBuilder.MapPost(Logout, "logout").RequireAuthorization();
    }

    [EndpointSummary("Get the current user's account and roles")]
    [EndpointDescription("Returns the authenticated user's email and roles.")]
    public static async Task<Results<Ok<CurrentUserResponse>, NotFound>> GetCurrentUser(
        ClaimsPrincipal principal,
        UserManager<ApplicationUser> userManager,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.GetUserAsync(principal);
        if (user is null)
        {
            return TypedResults.NotFound();
        }

        var roles = await userManager.GetRolesAsync(user);
        return TypedResults.Ok(new CurrentUserResponse(user.Email ?? string.Empty, roles.ToArray()));
    }

    [EndpointSummary("Register a customer account")]
    [EndpointDescription("Creates a new account with the Customer role. Use the Identity login endpoint to obtain an access token.")]
    public static async Task<Results<Ok<CustomerRegistrationResponse>, ValidationProblem>> RegisterCustomer(
        CustomerRegistrationRequest request,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ApplicationDbContext context,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var email = request.Email.Trim();
        var firstName = request.FirstName.Trim();
        var lastName = request.LastName.Trim();
        var nationality = request.Nationality.Trim();
        var validationErrors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName))
        {
            validationErrors["Name"] = ["Enter both your first and last name."];
        }
        else if (firstName.Length + lastName.Length + 1 > 200)
        {
            validationErrors["Name"] = ["Your full name must be 200 characters or fewer."];
        }

        if (string.IsNullOrWhiteSpace(nationality))
        {
            validationErrors[nameof(request.Nationality)] = ["Select your nationality."];
        }

        if (!PhoneNumberNormalizer.TryNormalize(request.PhoneNumber, out var phoneNumber))
        {
            validationErrors[nameof(request.PhoneNumber)] = [PhoneNumberNormalizer.InvalidPhoneNumberMessage];
        }

        var todayInVietnam = DateOnly.FromDateTime(
            DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(7)).DateTime);
        if (request.DateOfBirth is { } dateOfBirth && dateOfBirth > todayInVietnam)
        {
            validationErrors[nameof(request.DateOfBirth)] = ["Date of birth cannot be in the future."];
        }

        if (validationErrors.Count > 0)
        {
            return TypedResults.ValidationProblem(validationErrors);
        }

        var user = new ApplicationUser
        {
            UserName = email,
            Email = email
        };

        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);

        var createResult = await userManager.CreateAsync(user, request.Password);
        if (!createResult.Succeeded)
        {
            return TypedResults.ValidationProblem(ToIdentityErrors(createResult));
        }

        if (!await roleManager.RoleExistsAsync(Roles.Customer))
        {
            var roleResult = await roleManager.CreateAsync(new IdentityRole(Roles.Customer));
            if (!roleResult.Succeeded && !await roleManager.RoleExistsAsync(Roles.Customer))
            {
                return TypedResults.ValidationProblem(ToIdentityErrors(roleResult));
            }
        }

        var addRoleResult = await userManager.AddToRoleAsync(user, Roles.Customer);
        if (!addRoleResult.Succeeded)
        {
            return TypedResults.ValidationProblem(ToIdentityErrors(addRoleResult));
        }

        context.Guests.Add(new Guest
        {
            FullName = $"{lastName} {firstName}",
            PhoneNumber = phoneNumber,
            Email = email,
            Nationality = nationality,
            DateOfBirth = request.DateOfBirth,
            UserId = user.Id
        });
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return TypedResults.Ok(new CustomerRegistrationResponse(user.Id, email));
    }

    [EndpointSummary("List receptionist accounts")]
    [EndpointDescription("Returns receptionist accounts. Administrators only.")]
    public static async Task<Ok<IReadOnlyList<StaffAccountResponse>>> GetReceptionists(
        UserManager<ApplicationUser> userManager,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var users = await userManager.GetUsersInRoleAsync(Roles.Receptionist);
        var now = DateTimeOffset.UtcNow;

        return TypedResults.Ok<IReadOnlyList<StaffAccountResponse>>(
            users.Select(user => ToStaffResponse(user, now)).ToList());
    }

    [EndpointSummary("Get a receptionist account")]
    [EndpointDescription("Returns a receptionist account by ID. Administrators only.")]
    public static async Task<Ok<StaffAccountResponse>> GetReceptionistById(
        string id,
        UserManager<ApplicationUser> userManager,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var user = await userManager.FindByIdAsync(id);
        if (user is null || !await userManager.IsInRoleAsync(user, Roles.Receptionist))
        {
            throw new NotFoundException(
                nameof(ApplicationUser),
                "The receptionist account was not found.");
        }

        return TypedResults.Ok(ToStaffResponse(user, DateTimeOffset.UtcNow));
    }

    [EndpointSummary("Create a receptionist account")]
    [EndpointDescription("Creates a user with only the Receptionist role. Administrators only.")]
    public static async Task<Results<Created<StaffAccountResponse>, ValidationProblem>> CreateReceptionist(
        CreateReceptionistRequest request,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var email = request.Email.Trim();
        var user = new ApplicationUser
        {
            UserName = email,
            Email = email
        };

        var createResult = await userManager.CreateAsync(user, request.Password);
        if (!createResult.Succeeded)
        {
            return TypedResults.ValidationProblem(ToIdentityErrors(createResult));
        }

        if (!await roleManager.RoleExistsAsync(Roles.Receptionist))
        {
            var roleResult = await roleManager.CreateAsync(new IdentityRole(Roles.Receptionist));
            if (!roleResult.Succeeded
                && !await roleManager.RoleExistsAsync(Roles.Receptionist))
            {
                await RollBackCreatedUserAsync(userManager, user);
                return TypedResults.ValidationProblem(ToIdentityErrors(roleResult));
            }
        }

        var addRoleResult = await userManager.AddToRoleAsync(user, Roles.Receptionist);
        if (!addRoleResult.Succeeded)
        {
            await RollBackCreatedUserAsync(userManager, user);
            return TypedResults.ValidationProblem(ToIdentityErrors(addRoleResult));
        }

        var response = ToStaffResponse(user, DateTimeOffset.UtcNow);
        return TypedResults.Created($"/api/Users/staff/{user.Id}", response);
    }

    [EndpointSummary("Log out")]
    [EndpointDescription("Logs out the current user by clearing the authentication cookie.")]
    public static async Task<Results<Ok, UnauthorizedHttpResult>> Logout(SignInManager<ApplicationUser> signInManager, [FromBody] object empty)
    {
        if (empty != null)
        {
            await signInManager.SignOutAsync();
            return TypedResults.Ok();
        }

        return TypedResults.Unauthorized();
    }

    private static Dictionary<string, string[]> ToIdentityErrors(IdentityResult result) =>
        new()
        {
            ["Identity"] = result.Errors.Select(error => error.Description).ToArray()
        };

    private static StaffAccountResponse ToStaffResponse(
        ApplicationUser user,
        DateTimeOffset now) =>
        new(user.Id, user.Email ?? string.Empty, user.LockoutEnd > now);

    private static async Task RollBackCreatedUserAsync(
        UserManager<ApplicationUser> userManager,
        ApplicationUser user)
    {
        var rollbackResult = await userManager.DeleteAsync(user);
        if (!rollbackResult.Succeeded)
        {
            throw new InvalidOperationException(
                "Failed to roll back the receptionist account after role setup failed.");
        }
    }
}

/// <summary>Credentials used to register a customer account.</summary>
public sealed record CustomerRegistrationRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }

    [Required, MaxLength(100)]
    public required string FirstName { get; init; }

    [Required, MaxLength(100)]
    public required string LastName { get; init; }

    [Required, MaxLength(100)]
    public required string Nationality { get; init; }

    [Required, MaxLength(30)]
    public required string PhoneNumber { get; init; }

    public DateOnly? DateOfBirth { get; init; }

    [Required, MinLength(12)]
    public required string Password { get; init; }
}

/// <summary>Public account information returned after customer registration.</summary>
public sealed record CustomerRegistrationResponse(string UserId, string Email);

/// <summary>Identity and roles for the authenticated account.</summary>
public sealed record CurrentUserResponse(string Email, IReadOnlyList<string> Roles);

/// <summary>Credentials used by an administrator to create a receptionist account.</summary>
public sealed record CreateReceptionistRequest
{
    [Required, EmailAddress, MaxLength(256)]
    public required string Email { get; init; }

    [Required]
    public required string Password { get; init; }
}

/// <summary>Public account information for a receptionist.</summary>
public sealed record StaffAccountResponse(string UserId, string? Email, bool IsLockedOut);
