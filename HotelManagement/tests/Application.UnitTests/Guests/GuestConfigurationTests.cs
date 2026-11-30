using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using HotelManagement.Infrastructure.Data.Configurations;
using NUnit.Framework;
using Shouldly;

namespace HotelManagement.Application.UnitTests.Guests;

public class GuestConfigurationTests
{
    [Test]
    public void GuestModelHasUniqueAccountAndBoundedContactFields()
    {
        var modelBuilder = new ModelBuilder();
        var guestBuilder = modelBuilder.Entity<Guest>();
        new GuestConfiguration().Configure(guestBuilder);
        var guestEntity = modelBuilder.Model.FindEntityType(typeof(Guest))!;
        var userIdIndex = guestEntity.GetIndexes()
            .Single(index => index.Properties.Any(property => property.Name == nameof(Guest.UserId)));

        userIdIndex.IsUnique.ShouldBeTrue();
        guestEntity.FindProperty(nameof(Guest.PhoneNumber))!.GetMaxLength().ShouldBe(30);
        guestEntity.FindProperty(nameof(Guest.Notes))!.GetMaxLength().ShouldBe(500);
    }
}
