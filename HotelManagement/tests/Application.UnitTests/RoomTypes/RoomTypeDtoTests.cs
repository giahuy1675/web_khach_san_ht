using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Entities;
using NUnit.Framework;
using Shouldly;

namespace HotelManagement.Application.UnitTests.RoomTypes;

public class RoomTypeDtoTests
{
    [TestCase("executive-suite")]
    [TestCase(null)]
    public void UsesIdAsCodeAndPreservesLegacyCode(string? legacyCode)
    {
        var roomType = new RoomType { Id = 42, LegacyCode = legacyCode, Name = "Old name" };

        var original = RoomTypeDto.FromEntity(roomType);
        roomType.Name = "New name";
        var renamed = RoomTypeDto.FromEntity(roomType);

        original.Code.ShouldBe("42");
        renamed.Code.ShouldBe(original.Code);
        renamed.LegacyCode.ShouldBe(legacyCode);
    }
}
