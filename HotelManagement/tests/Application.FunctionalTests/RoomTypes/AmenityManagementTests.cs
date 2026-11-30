using HotelManagement.Application.Amenities.Commands.CreateAmenity;
using HotelManagement.Application.Amenities.Commands.DeleteAmenity;
using HotelManagement.Application.Amenities.Commands.UpdateAmenity;
using HotelManagement.Application.Amenities.Queries.GetAmenities;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.RoomTypes.Commands.CreateRoomType;
using HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenities;
using HotelManagement.Application.RoomTypes.Queries.GetActiveRoomTypes;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.FunctionalTests.RoomTypes;

public sealed class AmenityManagementTests : TestBase
{
    [Test]
    public async Task AdministratorCanManageAmenitiesAndAssignThemToRoomType()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await TestApp.SendAsync(CreateRoomType());
        var amenity = await TestApp.SendAsync(
            new CreateAmenityCommand("Bathroom", "Hair dryer", "hair-dryer"));

        var updatedAmenity = await TestApp.SendAsync(
            new UpdateAmenityCommand(amenity.Id, "Bathroom", "Hair dryer", "hair-dryer-v2"));
        updatedAmenity.IconName.ShouldBe("hair-dryer-v2");

        var amenities = await TestApp.SendAsync(new GetAmenitiesQuery());
        amenities.Select(item => item.Id).ShouldContain(amenity.Id);

        await TestApp.SendAsync(
            new SetRoomTypeAmenitiesCommand(roomType.Id, [amenity.Id]));

        var publicRoomType = (await TestApp.SendAsync(new GetActiveRoomTypesQuery()))
            .Single(item => item.Id == roomType.Id);
        publicRoomType.Amenities.Select(item => item.Id).ShouldBe(new[] { amenity.Id });

        await Should.ThrowAsync<ResourceConflictException>(
            () => TestApp.SendAsync(new DeleteAmenityCommand(amenity.Id)));

        await TestApp.SendAsync(new SetRoomTypeAmenitiesCommand(roomType.Id, []));
        await TestApp.SendAsync(new DeleteAmenityCommand(amenity.Id));

        (await TestApp.FindAsync<Amenity>(amenity.Id)).ShouldBeNull();
    }

    [Test]
    public async Task ReceptionistCannotManageAmenities()
    {
        await TestApp.RunAsUserAsync(
            "amenity-receptionist@local",
            "Receptionist123!",
            [Roles.Receptionist]);

        await Should.ThrowAsync<ForbiddenAccessException>(
            () => TestApp.SendAsync(new GetAmenitiesQuery()));
    }

    [Test]
    public async Task RoomTypeCannotBeAssignedUnknownAmenityIds()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await TestApp.SendAsync(CreateRoomType());

        await Should.ThrowAsync<ValidationException>(
            () => TestApp.SendAsync(
                new SetRoomTypeAmenitiesCommand(roomType.Id, [int.MaxValue])));
    }

    private static CreateRoomTypeCommand CreateRoomType() =>
        new(
            Code: $"TEST-{Guid.NewGuid():N}",
            Name: "Amenity test room type",
            Description: "Room type used by amenity management tests.",
            BasePricePerNight: 180m,
            AreaSqm: 25,
            BedType: "Queen",
            ViewType: "City",
            MaxAdults: 2,
            MaxChildren: 1,
            MaxOccupancy: 3,
            AllowsPets: false);
}
