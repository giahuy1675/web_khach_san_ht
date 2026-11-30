using System.Text;

namespace HotelManagement.Application.Common.PhoneNumbers;

public static class PhoneNumberNormalizer
{
    public const string InvalidPhoneNumberMessage =
        "Enter a valid Vietnamese phone number or international number, such as 0901234567 or +14155552671.";

    public static bool TryNormalize(string? phoneNumber, out string normalizedPhoneNumber)
    {
        normalizedPhoneNumber = string.Empty;

        if (string.IsNullOrWhiteSpace(phoneNumber) || phoneNumber.Length > 30)
        {
            return false;
        }

        var digits = new StringBuilder(phoneNumber.Length);
        var hasInternationalPrefix = false;

        foreach (var character in phoneNumber.Trim())
        {
            if (character >= '0' && character <= '9')
            {
                digits.Append(character);
            }
            else if (character == '+' && digits.Length == 0 && !hasInternationalPrefix)
            {
                hasInternationalPrefix = true;
            }
            else if (!char.IsWhiteSpace(character) && character is not '-' and not '(' and not ')' and not '.')
            {
                return false;
            }
        }

        var number = digits.ToString();
        if (number.Length == 0
            || (hasInternationalPrefix && number.StartsWith("00", StringComparison.Ordinal)))
        {
            return false;
        }

        var isVietnameseNumber = number.StartsWith("84", StringComparison.Ordinal);
        if (!hasInternationalPrefix)
        {
            if (number.StartsWith("00", StringComparison.Ordinal))
            {
                number = number[2..];
                if (number.Length == 0)
                {
                    return false;
                }

                isVietnameseNumber = number.StartsWith("84", StringComparison.Ordinal);
            }
            else if (number.StartsWith('0'))
            {
                if (number.Length != 10)
                {
                    return false;
                }

                number = $"84{number[1..]}";
                isVietnameseNumber = true;
            }
            else if (!isVietnameseNumber)
            {
                return false;
            }
        }

        if (isVietnameseNumber)
        {
            var nationalNumber = number[2..];
            if (nationalNumber.Length != 9 || nationalNumber[0] is not ('2' or '3' or '5' or '7' or '8' or '9'))
            {
                return false;
            }
        }
        else if (number.Length is < 8 or > 15 || number[0] == '0')
        {
            return false;
        }

        normalizedPhoneNumber = $"+{number}";
        return true;
    }
}
