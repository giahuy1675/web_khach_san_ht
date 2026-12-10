using HotelManagement.Application.RoomRatePlans;
using HotelManagement.Application.RoomRatePlans.Models;
using NUnit.Framework;
using Shouldly;

namespace HotelManagement.Application.UnitTests.RoomRatePlans;

public sealed class AnnualRatePlanScheduleValidatorTests
{
    [Test]
    public void DraftCanBeSavedBeforeDatesAndRatesAreComplete()
    {
        var failures = AnnualRatePlanScheduleValidator.ValidateDraft(
            2027,
            [new RoomRateSeasonInput("Ngày thường", [], [])]);

        failures.ShouldBeEmpty();
    }

    [Test]
    public void DraftValidationRejectsOverlappingDateRangesAcrossSeasons()
    {
        var failures = AnnualRatePlanScheduleValidator.ValidateDraft(
            2027,
            [
                new RoomRateSeasonInput(
                    "Ngày thường",
                    [new SeasonDateRangeInput(new DateOnly(2027, 1, 1), new DateOnly(2027, 1, 31))],
                    []),
                new RoomRateSeasonInput(
                    "Tết Dương lịch",
                    [new SeasonDateRangeInput(new DateOnly(2027, 1, 31), new DateOnly(2027, 2, 2))],
                    [])
            ]);

        failures.ShouldContain(failure => failure.ErrorMessage.Contains("overlap"));
    }

    [Test]
    public void CompleteScheduleMayUseMultipleRangesForOneSeason()
    {
        var failures = AnnualRatePlanScheduleValidator.Validate(
            2027,
            [
                new RoomRateSeasonInput(
                    "Ngày thường",
                    [
                        new SeasonDateRangeInput(new DateOnly(2027, 1, 1), new DateOnly(2027, 1, 30)),
                        new SeasonDateRangeInput(new DateOnly(2027, 2, 2), new DateOnly(2027, 12, 31))
                    ],
                    [new SeasonRoomTypeRateInput(1, 900000m)]),
                new RoomRateSeasonInput(
                    "Lễ",
                    [new SeasonDateRangeInput(new DateOnly(2027, 1, 31), new DateOnly(2027, 2, 1))],
                    [new SeasonRoomTypeRateInput(1, 1200000m)])
            ],
            new HashSet<int> { 1 });

        failures.ShouldBeEmpty();
    }

    [Test]
    public void PublishValidationRejectsDateGapsAndMissingActiveRoomTypeRates()
    {
        var failures = AnnualRatePlanScheduleValidator.Validate(
            2027,
            [
                new RoomRateSeasonInput(
                    "Ngày thường",
                    [
                        new SeasonDateRangeInput(new DateOnly(2027, 1, 1), new DateOnly(2027, 1, 30)),
                        new SeasonDateRangeInput(new DateOnly(2027, 2, 1), new DateOnly(2027, 12, 31))
                    ],
                    [])
            ],
            new HashSet<int> { 1 });

        failures.ShouldContain(failure => failure.ErrorMessage.Contains("gaps"));
        failures.ShouldContain(failure => failure.ErrorMessage.Contains("missing a price"));
    }

    [Test]
    public void PublishValidationRejectsOverlappingRanges()
    {
        var failures = AnnualRatePlanScheduleValidator.Validate(
            2027,
            [
                new RoomRateSeasonInput(
                    "Ngày thường",
                    [new SeasonDateRangeInput(new DateOnly(2027, 1, 1), new DateOnly(2027, 6, 30))],
                    [new SeasonRoomTypeRateInput(1, 900000m)]),
                new RoomRateSeasonInput(
                    "Lễ",
                    [new SeasonDateRangeInput(new DateOnly(2027, 6, 30), new DateOnly(2027, 12, 31))],
                    [new SeasonRoomTypeRateInput(1, 1200000m)])
            ],
            new HashSet<int> { 1 });

        failures.ShouldContain(failure => failure.ErrorMessage.Contains("overlap"));
    }
}
