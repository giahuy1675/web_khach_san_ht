using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Commands.UpdateAmenity;

[Authorize(Roles = Roles.Administrator)]
public sealed record UpdateAmenityCommand(
    int Id,
    string Category,
    string Name,
    string? IconName) : IRequest<AmenityDto>;

public sealed class UpdateAmenityCommandHandler(IApplicationDbContext context)
    : IRequestHandler<UpdateAmenityCommand, AmenityDto>
{
    public async Task<AmenityDto> Handle(
        UpdateAmenityCommand request,
        CancellationToken cancellationToken)
    {
        var amenity = await context.Amenities
            .Include(item => item.AmenityGroup)
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (amenity is null)
        {
            throw new NotFoundException(
                nameof(Amenity),
                $"Amenity with ID '{request.Id}' was not found.");
        }

        var category = request.Category.Trim();
        var name = request.Name.Trim();
        var categoryKey = category.ToLowerInvariant();
        var nameKey = name.ToLowerInvariant();

        var matchingGroups = await context.AmenityGroups
            .Where(item => item.Name.ToLower() == categoryKey)
            .Take(2)
            .ToListAsync(cancellationToken);
        if (matchingGroups.Count == 0)
        {
            throw new NotFoundException("Amenity group", $"Amenity group '{category}' was not found.");
        }
        var group = matchingGroups.Count == 1
            ? matchingGroups[0]
            : amenity.AmenityGroup.Name.ToLowerInvariant() == categoryKey
                ? amenity.AmenityGroup
                : throw new ResourceConflictException("Multiple amenity groups have this name. Specify the group ID.");
        if (await context.Amenities.AnyAsync(
                item => item.Id != request.Id && item.AmenityGroupId == group.Id && item.Name.ToLower() == nameKey,
                cancellationToken))
            throw new ResourceConflictException("An amenity with this name already exists in the category.");
        if (group.Id != amenity.AmenityGroupId && !await context.Amenities.AnyAsync(
                item => item.AmenityGroupId == amenity.AmenityGroupId && item.Id != amenity.Id,
                cancellationToken))
        {
            throw new ResourceConflictException("A group must contain at least one amenity.");
        }
        amenity.AmenityGroup = group;
        amenity.Name = name;
        amenity.IconName = string.IsNullOrWhiteSpace(request.IconName)
            ? null
            : request.IconName.Trim();

        await context.SaveChangesAsync(cancellationToken);
        return AmenityDto.FromEntity(amenity);
    }
}

public sealed class UpdateAmenityCommandValidator : AbstractValidator<UpdateAmenityCommand>
{
    public UpdateAmenityCommandValidator()
    {
        RuleFor(command => command.Id).GreaterThan(0);
        RuleFor(command => command.Category).NotEmpty().MaximumLength(120);
        RuleFor(command => command.Name).NotEmpty().MaximumLength(200);
        RuleFor(command => command.IconName).MaximumLength(50);
    }
}
