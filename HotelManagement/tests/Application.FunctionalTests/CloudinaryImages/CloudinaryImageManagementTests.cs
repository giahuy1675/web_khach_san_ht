using HotelManagement.Application.CloudinaryImages.Commands;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.RoomTypes.Commands.CreateRoomType;
using HotelManagement.Application.RoomTypes.Queries.GetActiveRoomTypes;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;
using HotelManagement.Application.FunctionalTests.Infrastructure;

namespace HotelManagement.Application.FunctionalTests.CloudinaryImages;

public sealed class CloudinaryImageManagementTests : TestBase
{
    [Test]
    public async Task AdministratorCanSetAnyRoomTypeImageAsPrimaryWithoutChangingOtherImageOrder()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await TestApp.SendAsync(new CreateRoomTypeCommand(
            Name: "Image order test room",
            Description: "Room type used to verify primary image ordering.",
            BasePricePerNight: 180m,
            AreaSqm: 25,
            BedType: "Queen",
            ViewType: "City",
            MaxAdults: 2,
            MaxChildren: 1,
            MaxOccupancy: 3,
            AllowsPets: false));

        await TestApp.AddAsync(new CloudinaryImage
        {
            OwnerType = ImageOwnerType.RoomType,
            OwnerId = roomType.Id,
            PublicId = "image-second",
            SecureUrl = "https://example.com/second.jpg",
            DisplayOrder = 1
        });
        var primaryImage = new CloudinaryImage
        {
            OwnerType = ImageOwnerType.RoomType,
            OwnerId = roomType.Id,
            PublicId = "image-third",
            SecureUrl = "https://example.com/third.jpg",
            DisplayOrder = 2
        };
        await TestApp.AddAsync(primaryImage);
        await TestApp.AddAsync(new CloudinaryImage
        {
            OwnerType = ImageOwnerType.RoomType,
            OwnerId = roomType.Id,
            PublicId = "image-first",
            SecureUrl = "https://example.com/first.jpg",
            DisplayOrder = 0
        });

        var result = await TestApp.SendAsync(new SetPrimaryCloudinaryImageCommand(primaryImage.Id));

        result.DisplayOrder.ShouldBe(0);
        var room = (await TestApp.SendAsync(new GetActiveRoomTypesQuery()))
            .Single(item => item.Id == roomType.Id);
        room.ImageUrls.ShouldBe(new[]
        {
            "https://example.com/third.jpg",
            "https://example.com/first.jpg",
            "https://example.com/second.jpg"
        });
    }

    [Test]
    public async Task SettingUnknownImageAsPrimaryReturnsNotFound()
    {
        await TestApp.RunAsAdministratorAsync();

        await Should.ThrowAsync<NotFoundException>(
            () => TestApp.SendAsync(new SetPrimaryCloudinaryImageCommand(int.MaxValue)));
    }
}
