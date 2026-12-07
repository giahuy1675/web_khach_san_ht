using HotelManagement.Application.Amenities.Commands.CreateAmenity;
using HotelManagement.Application.Amenities.Commands.DeleteAmenity;
using HotelManagement.Application.Amenities.Commands.DeleteAmenityGroup;
using HotelManagement.Application.Amenities.Commands.DeleteAmenityGroupById;
using HotelManagement.Application.Amenities.Commands.RenameAmenityGroup;
using HotelManagement.Application.Amenities.Commands.SaveAmenityGroup;
using HotelManagement.Application.Amenities.Commands.UpdateAmenity;
using HotelManagement.Application.Amenities.Queries.GetAmenities;
using HotelManagement.Application.Amenities.Queries.GetAmenityGroups;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.RoomTypes.Commands.CreateRoomType;
using HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenities;
using HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenityGroups;
using HotelManagement.Application.RoomTypes.Queries.GetActiveRoomTypes;
using HotelManagement.Application.RoomTypes.Queries.GetRoomTypeById;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.FunctionalTests.RoomTypes;

public sealed class AmenityManagementTests : TestBase
{
    [Test]
    public async Task PublicRoomTypesReturnOnlyTheirOwnImagesInDisplayOrder()
    {
        await TestApp.RunAsAdministratorAsync();
        var first = await TestApp.SendAsync(CreateRoomType());
        var second = await TestApp.SendAsync(CreateRoomType() with { Name = "Room without images" });
        await TestApp.AddAsync(new CloudinaryImage
        {
            OwnerType = ImageOwnerType.RoomType, OwnerId = first.Id,
            PublicId = "test-later", SecureUrl = "https://example.com/later.jpg", DisplayOrder = 2
        });
        await TestApp.AddAsync(new CloudinaryImage
        {
            OwnerType = ImageOwnerType.RoomType, OwnerId = first.Id,
            PublicId = "test-first", SecureUrl = "https://example.com/first.jpg", DisplayOrder = 1
        });
        await TestApp.AddAsync(new CloudinaryImage
        {
            OwnerType = ImageOwnerType.Room, OwnerId = first.Id,
            PublicId = "test-room", SecureUrl = "https://example.com/physical-room.jpg", DisplayOrder = 0
        });

        var rooms = await TestApp.SendAsync(new GetActiveRoomTypesQuery());
        var expected = new[] { "https://example.com/first.jpg", "https://example.com/later.jpg" };
        rooms.Single(item => item.Id == first.Id).ImageUrls.ShouldBe(expected);
        rooms.Single(item => item.Id == second.Id).ImageUrls.ShouldBeEmpty();
        (await TestApp.SendAsync(new GetRoomTypeByIdQuery(first.Id))).ImageUrls.ShouldBe(expected);
    }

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
            () => TestApp.SendAsync(new DeleteAmenityGroupCommand("Bathroom")));

        await TestApp.SendAsync(new SetRoomTypeAmenitiesCommand(roomType.Id, []));
        await TestApp.SendAsync(new DeleteAmenityGroupCommand("Bathroom"));

        (await TestApp.FindAsync<Amenity>(amenity.Id)).ShouldBeNull();
    }

    [Test]
    public async Task AssignedGroupsReflectAddedAndRemovedDetails()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await TestApp.SendAsync(CreateRoomType());
        var group = await TestApp.SendAsync(new SaveAmenityGroupCommand(
            null, "Room space", "door",
            [new(null, "Balcony"), new(null, "Living room")]));
        await TestApp.SendAsync(new SetRoomTypeAmenityGroupsCommand(roomType.Id, [group.Id]));

        var updated = await TestApp.SendAsync(new SaveAmenityGroupCommand(
            group.Id, "Room space", "door",
            [new(group.Amenities[0].Id, group.Amenities[0].Name), new(null, "Terrace")]));

        var room = (await TestApp.SendAsync(new GetActiveRoomTypesQuery())).Single(item => item.Id == roomType.Id);
        room.AmenityGroupIds.ShouldContain(group.Id);
        room.Amenities.Select(item => item.Name).OrderBy(name => name)
            .ShouldBe(updated.Amenities.Select(item => item.Name).OrderBy(name => name));
        room.Amenities.Select(item => item.Name).ShouldContain("Terrace");
        room.Amenities.Count.ShouldBe(2);
        updated.RoomTypeId.ShouldBe(roomType.Id);
    }

    [Test]
    public async Task GroupCanOnlyBelongToOneRoomTypeAndCanBeReassignedAfterRemoval()
    {
        await TestApp.RunAsAdministratorAsync();
        var first = await TestApp.SendAsync(CreateRoomType());
        var second = await TestApp.SendAsync(CreateRoomType() with { Name = "Another room type" });
        var group = await TestApp.SendAsync(new SaveAmenityGroupCommand(
            null, "Bathroom", "bath", [new(null, "Shower")]));
        group.RoomTypeId.ShouldBeNull();

        await TestApp.SendAsync(new SetRoomTypeAmenityGroupsCommand(first.Id, [group.Id]));
        (await TestApp.SendAsync(new GetAmenityGroupsQuery())).Single(item => item.Id == group.Id)
            .RoomTypeId.ShouldBe(first.Id);
        await Should.ThrowAsync<ResourceConflictException>(
            () => TestApp.SendAsync(new SetRoomTypeAmenityGroupsCommand(second.Id, [group.Id])));
        await Should.ThrowAsync<ResourceConflictException>(
            () => TestApp.SendAsync(new DeleteAmenityGroupByIdCommand(group.Id)));

        await TestApp.SendAsync(new SetRoomTypeAmenityGroupsCommand(first.Id, []));
        await TestApp.SendAsync(new SetRoomTypeAmenityGroupsCommand(second.Id, [group.Id]));
        (await TestApp.SendAsync(new GetAmenityGroupsQuery())).Single(item => item.Id == group.Id)
            .RoomTypeId.ShouldBe(second.Id);
    }

    [Test]
    public async Task DuplicateGroupNamesRequireIdForDeletion()
    {
        await TestApp.RunAsAdministratorAsync();
        var first = await TestApp.SendAsync(new SaveAmenityGroupCommand(null, "Bathroom", "bath", [new(null, "Shower")]));
        var second = await TestApp.SendAsync(new SaveAmenityGroupCommand(null, "Bathroom", "bath", [new(null, "Tub")]));
        await Should.ThrowAsync<ResourceConflictException>(
            () => TestApp.SendAsync(new DeleteAmenityGroupCommand("Bathroom")));
        await TestApp.SendAsync(new DeleteAmenityGroupByIdCommand(first.Id));
        (await TestApp.SendAsync(new GetAmenityGroupsQuery())).Select(item => item.Id).ShouldContain(second.Id);
    }

    [Test]
    public async Task RenameGroupUpdatesAllAmenitiesAndRejectsExistingGroup()
    {
        await TestApp.RunAsAdministratorAsync();
        var first = await TestApp.SendAsync(new CreateAmenityCommand("Bathroom", "Shower", null));
        var second = await TestApp.SendAsync(new CreateAmenityCommand("bathroom", "Towels", null));
        await TestApp.SendAsync(new CreateAmenityCommand("Bedroom", "Bed", null));

        await Should.ThrowAsync<ResourceConflictException>(
            () => TestApp.SendAsync(new RenameAmenityGroupCommand("Bathroom", "Bedroom")));
        (await TestApp.SendAsync(new GetAmenitiesQuery())).Single(item => item.Id == first.Id).Category.ShouldBe("Bathroom");

        await TestApp.SendAsync(new RenameAmenityGroupCommand("BATHROOM", "Bath"));
        var renamed = await TestApp.SendAsync(new GetAmenitiesQuery());
        renamed.Single(item => item.Id == first.Id).Category.ShouldBe("Bath");
        renamed.Single(item => item.Id == second.Id).Category.ShouldBe("Bath");
    }

    [Test]
    public async Task DeleteGroupRejectsUsedAmenitiesWithoutDeletingAny()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await TestApp.SendAsync(CreateRoomType());
        var used = await TestApp.SendAsync(new CreateAmenityCommand("Bathroom", "Shower", null));
        var unused = await TestApp.SendAsync(new CreateAmenityCommand("Bathroom", "Towels", null));
        await TestApp.SendAsync(new SetRoomTypeAmenitiesCommand(roomType.Id, [used.Id]));

        await Should.ThrowAsync<ResourceConflictException>(
            () => TestApp.SendAsync(new DeleteAmenityGroupCommand("bathroom")));
        (await TestApp.FindAsync<Amenity>(used.Id)).ShouldNotBeNull();
        (await TestApp.FindAsync<Amenity>(unused.Id)).ShouldNotBeNull();

        await TestApp.SendAsync(new SetRoomTypeAmenitiesCommand(roomType.Id, []));
        await TestApp.SendAsync(new DeleteAmenityGroupCommand("Bathroom"));
        (await TestApp.FindAsync<Amenity>(used.Id)).ShouldBeNull();
        (await TestApp.FindAsync<Amenity>(unused.Id)).ShouldBeNull();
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
