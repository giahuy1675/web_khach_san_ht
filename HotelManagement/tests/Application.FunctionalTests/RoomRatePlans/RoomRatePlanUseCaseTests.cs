using HotelManagement.Application.Bookings.Commands.CreateBooking;
using HotelManagement.Application.Bookings.Exceptions;
using HotelManagement.Application.Bookings.Models;
using HotelManagement.Application.Bookings.Queries.SearchAvailability;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.FunctionalTests.Infrastructure;
using HotelManagement.Application.RoomRatePlans.Commands.PublishAnnualRatePlan;
using HotelManagement.Application.RoomRatePlans.Commands.SaveAnnualRatePlanDraft;
using HotelManagement.Application.RoomRatePlans.Models;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;

namespace HotelManagement.Application.FunctionalTests.RoomRatePlans;

public sealed class RoomRatePlanUseCaseTests : TestBase
{
    [Test]
    public async Task IncompleteDraftCanBeSavedButCannotBePublished()
    {
        await TestApp.RunAsAdministratorAsync();
        await CreateRoomTypeWithRoomsAsync(1);
        var year = DateTime.Today.Year + 1;

        var draft = await TestApp.SendAsync(new SaveAnnualRatePlanDraftCommand(
            year,
            [
                new RoomRateSeasonInput("Ngày thường", [], [])
            ]));

        draft.Status.ShouldBe(AnnualRatePlanStatus.Draft);
        draft.Seasons.Single().Name.ShouldBe("Ngày thường");
        await Should.ThrowAsync<ValidationException>(
            () => TestApp.SendAsync(new PublishAnnualRatePlanCommand(year)));
    }

    [Test]
    public async Task BookingUsesPublishedSeasonRatesAndRejectsAnOldQuote()
    {
        await TestApp.RunAsAdministratorAsync();
        var roomType = await CreateRoomTypeWithRoomsAsync(2);
        var year = DateTime.Today.Year + 1;
        var checkIn = new DateOnly(year, 2, 10);
        var checkOut = checkIn.AddDays(2);

        await SaveAndPublishPlanAsync(year, roomType.Id, normalPrice: 100m, holidayPrice: 500m);

        var oldQuote = (await TestApp.SendAsync(new SearchAvailabilityQuery(
            checkIn,
            checkOut,
            Adults: 2,
            Children: 0,
            PetsIncluded: false))).Single();
        oldQuote.TotalPrice.ShouldBe(600m);
        oldQuote.PriceBreakdown.Select(item => item.SeasonName)
            .ShouldBe(["Tết", "Ngày thường"]);

        var firstBooking = await TestApp.SendAsync(CreateBooking(roomType.Id, checkIn, oldQuote));
        firstBooking.TotalAmount.ShouldBe(600m);
        firstBooking.Rooms.Single().NightlyRates
            .Select(rate => rate.PricePerNight)
            .ShouldBe([500m, 100m]);

        await SaveAndPublishPlanAsync(year, roomType.Id, normalPrice: 100m, holidayPrice: 700m);

        await Should.ThrowAsync<BookingPriceChangedException>(
            () => TestApp.SendAsync(CreateBooking(roomType.Id, checkIn, oldQuote)));

        var currentQuote = (await TestApp.SendAsync(new SearchAvailabilityQuery(
            checkIn,
            checkOut,
            Adults: 2,
            Children: 0,
            PetsIncluded: false))).Single();
        currentQuote.TotalPrice.ShouldBe(800m);
        firstBooking.Rooms.Single().PriceBreakdown
            .Single(item => item.SeasonName == "Tết")
            .PricePerNight.ShouldBe(500m);

        var confirmedBooking = await TestApp.SendAsync(CreateBooking(roomType.Id, checkIn, currentQuote));
        confirmedBooking.TotalAmount.ShouldBe(800m);
    }

    private static async Task SaveAndPublishPlanAsync(
        int year,
        int roomTypeId,
        decimal normalPrice,
        decimal holidayPrice)
    {
        await TestApp.SendAsync(new SaveAnnualRatePlanDraftCommand(
            year,
            [
                new RoomRateSeasonInput(
                    "Ngày thường",
                    [
                        new SeasonDateRangeInput(new DateOnly(year, 1, 1), new DateOnly(year, 2, 9)),
                        new SeasonDateRangeInput(new DateOnly(year, 2, 11), new DateOnly(year, 12, 31))
                    ],
                    [new SeasonRoomTypeRateInput(roomTypeId, normalPrice)]),
                new RoomRateSeasonInput(
                    "Tết",
                    [new SeasonDateRangeInput(new DateOnly(year, 2, 10), new DateOnly(year, 2, 10))],
                    [new SeasonRoomTypeRateInput(roomTypeId, holidayPrice)])
            ]));

        await TestApp.SendAsync(new PublishAnnualRatePlanCommand(year));
    }

    private static CreateBookingCommand CreateBooking(
        int roomTypeId,
        DateOnly checkIn,
        RoomAvailabilityDto quote) =>
        new(
            roomTypeId,
            checkIn,
            checkIn.AddDays(2),
            Adults: 2,
            Children: 0,
            PetsIncluded: false,
            GuestFullName: "Seasonal Test Guest",
            GuestPhoneNumber: "090 123 4567",
            GuestEmail: null,
            SpecialRequests: null,
            ExpectedTotalAmount: quote.TotalPrice,
            ExpectedPriceBreakdown: quote.PriceBreakdown);

    private static async Task<RoomType> CreateRoomTypeWithRoomsAsync(int roomCount)
    {
        var roomType = new RoomType
        {
            Code = $"SEASON-{Guid.NewGuid():N}",
            Name = "Seasonal test room",
            Description = "A room for seasonal pricing tests.",
            BasePricePerNight = 180m,
            AreaSqm = 25,
            BedType = "Queen",
            ViewType = "City",
            MaxAdults = 2,
            MaxChildren = 1,
            MaxOccupancy = 3,
            AllowsPets = false
        };

        for (var index = 0; index < roomCount; index++)
        {
            roomType.Rooms.Add(new Room
            {
                RoomNumber = $"S{Guid.NewGuid():N}"[..20],
                Floor = 1
            });
        }

        await TestApp.AddAsync(roomType);
        return roomType;
    }
}
