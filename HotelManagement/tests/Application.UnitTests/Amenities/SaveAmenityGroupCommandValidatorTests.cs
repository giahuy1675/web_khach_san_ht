using HotelManagement.Application.Amenities.Commands.SaveAmenityGroup;
using NUnit.Framework;
using Shouldly;

namespace HotelManagement.Application.UnitTests.Amenities;

public class SaveAmenityGroupCommandValidatorTests
{
    private readonly SaveAmenityGroupCommandValidator _validator = new();

    [Test]
    public void RejectsDuplicateDetailNamesIgnoringCaseAndWhitespace()
    {
        var command = new SaveAmenityGroupCommand(null, "Bathroom", "shower",
            [new(null, "Towel"), new(null, " towel ")]);
        _validator.Validate(command).IsValid.ShouldBeFalse();
    }

    [Test]
    public void RejectsEmptyGroupAndMissingIcon()
    {
        var command = new SaveAmenityGroupCommand(null, "Bathroom", "", []);
        var result = _validator.Validate(command);
        result.Errors.Select(error => error.PropertyName).ShouldContain("Items");
        result.Errors.Select(error => error.PropertyName).ShouldContain("IconName");
    }
}
