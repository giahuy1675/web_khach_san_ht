using System.Net;
using System.Net.Http.Json;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Infrastructure.Data;
using HotelManagement.Infrastructure.Identity;
using HotelManagement.Web.Endpoints;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace HotelManagement.Application.FunctionalTests.Users;

public sealed class CustomerRegistrationTests : TestBase
{
    [Test]
    public async Task RegistrationCreatesCustomerAccountAndProfile()
    {
        var email = $"customer-{Guid.NewGuid():N}@example.com";
        var response = await FunctionalTestSetup.Client.PostAsJsonAsync(
            "/api/Users/register-customer",
            new CustomerRegistrationRequest
            {
                Email = email,
                FirstName = "An",
                LastName = "Nguyễn",
                Nationality = "Việt Nam",
                PhoneNumber = "090 123 4567",
                DateOfBirth = new DateOnly(1992, 5, 17),
                Password = "ValidCustomer123!"
            });

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var registration = await response.Content.ReadFromJsonAsync<CustomerRegistrationResponse>();
        registration.ShouldNotBeNull();
        registration!.Email.ShouldBe(email);

        using var scope = FunctionalTestSetup.ScopeFactory.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var guest = await context.Guests.SingleAsync(item => item.UserId == registration.UserId);
        guest.FullName.ShouldBe("Nguyễn An");
        guest.PhoneNumber.ShouldBe("+84901234567");
        guest.Nationality.ShouldBe("Việt Nam");
        guest.DateOfBirth.ShouldBe(new DateOnly(1992, 5, 17));

        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var user = await userManager.FindByIdAsync(registration.UserId);
        user.ShouldNotBeNull();
        (await userManager.IsInRoleAsync(user!, Roles.Customer)).ShouldBeTrue();
    }

    [Test]
    public async Task RegistrationWithInvalidPhoneNumberDoesNotCreateAnAccount()
    {
        var response = await FunctionalTestSetup.Client.PostAsJsonAsync(
            "/api/Users/register-customer",
            new CustomerRegistrationRequest
            {
                Email = $"customer-{Guid.NewGuid():N}@example.com",
                FirstName = "An",
                LastName = "Nguyễn",
                Nationality = "Việt Nam",
                PhoneNumber = "not-a-phone",
                Password = "ValidCustomer123!"
            });

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await TestApp.CountAsync<ApplicationUser>()).ShouldBe(0);
        (await TestApp.CountAsync<Guest>()).ShouldBe(0);
    }

    [Test]
    public async Task RegistrationWithFutureDateOfBirthDoesNotCreateAnAccount()
    {
        var futureDate = DateOnly.FromDateTime(
            DateTimeOffset.UtcNow.ToOffset(TimeSpan.FromHours(7)).DateTime.AddDays(1));
        var response = await FunctionalTestSetup.Client.PostAsJsonAsync(
            "/api/Users/register-customer",
            new CustomerRegistrationRequest
            {
                Email = $"customer-{Guid.NewGuid():N}@example.com",
                FirstName = "An",
                LastName = "Nguyễn",
                Nationality = "Việt Nam",
                PhoneNumber = "090 123 4567",
                DateOfBirth = futureDate,
                Password = "ValidCustomer123!"
            });

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        (await TestApp.CountAsync<ApplicationUser>()).ShouldBe(0);
        (await TestApp.CountAsync<Guest>()).ShouldBe(0);
    }
}
