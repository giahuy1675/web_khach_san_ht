using HotelManagement.Application.Common.PhoneNumbers;
using NUnit.Framework;
using Shouldly;

namespace HotelManagement.Application.UnitTests.Common.PhoneNumbers;

public class PhoneNumberNormalizerTests
{
    [TestCase("090 123 4567", "+84901234567")]
    [TestCase("84901234567", "+84901234567")]
    [TestCase("+1 (415) 555-2671", "+14155552671")]
    [TestCase("0044 20 7946 0958", "+442079460958")]
    public void TryNormalizeReturnsE164Number(string input, string expected)
    {
        var result = PhoneNumberNormalizer.TryNormalize(input, out var normalized);

        result.ShouldBeTrue();
        normalized.ShouldBe(expected);
    }

    [TestCase("0123456789")]
    [TestCase("09012345")]
    [TestCase("8490123456")]
    [TestCase("+00442079460958")]
    [TestCase("090ABC4567")]
    public void TryNormalizeRejectsMalformedNumbers(string input)
    {
        var result = PhoneNumberNormalizer.TryNormalize(input, out var normalized);

        result.ShouldBeFalse();
        normalized.ShouldBeEmpty();
    }
}
