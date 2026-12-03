using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Commands.CreateAmenity;

[Authorize(Roles = Roles.Administrator)]
public sealed record CreateAmenityCommand(
    string Category,
    string Name,
    string? IconName) : IRequest<AmenityDto>;

public sealed class CreateAmenityCommandHandler(IApplicationDbContext context)
    : IRequestHandler<CreateAmenityCommand, AmenityDto>
{
    public async Task<AmenityDto> Handle(
        CreateAmenityCommand request,
        CancellationToken cancellationToken)
    {
        var category = request.Category.Trim();
        var name = request.Name.Trim();
        var categoryKey = category.ToLowerInvariant();
        var nameKey = name.ToLowerInvariant();

        var matchingGroups = await context.AmenityGroups
            .Where(item => item.Name.ToLower() == categoryKey)
            .Take(2)
            .ToListAsync(cancellationToken);
        if (matchingGroups.Count > 1)
            throw new ResourceConflictException("Multiple amenity groups have this name. Specify the group ID.");
        var group = matchingGroups.SingleOrDefault();
        if (group is not null && await context.Amenities.AnyAsync(
                amenity => amenity.AmenityGroupId == group.Id && amenity.Name.ToLower() == nameKey,
                cancellationToken))
            throw new ResourceConflictException("An amenity with this name already exists in the category.");

        group ??= new AmenityGroup { Name = category, IconName = NormalizeOptionalText(request.IconName) };
        var amenity = new Amenity
        {
            AmenityGroup = group,
            Name = name,
            IconName = NormalizeOptionalText(request.IconName)
        };

        context.Amenities.Add(amenity);
        await context.SaveChangesAsync(cancellationToken);

        return AmenityDto.FromEntity(amenity);
    }

    private static string? NormalizeOptionalText(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}

public sealed class CreateAmenityCommandValidator : AbstractValidator<CreateAmenityCommand>
{
    public CreateAmenityCommandValidator()
    {
        RuleFor(command => command.Category).NotEmpty().MaximumLength(120);
        RuleFor(command => command.Name).NotEmpty().MaximumLength(200);
        RuleFor(command => command.IconName).MaximumLength(50);
    }
}
