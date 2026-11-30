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

        if (await context.Amenities.AnyAsync(
                item => item.Id != request.Id
                    && item.Category.ToLower() == categoryKey
                    && item.Name.ToLower() == nameKey,
                cancellationToken))
        {
            throw new ResourceConflictException(
                "An amenity with this name already exists in the category.");
        }

        amenity.Category = category;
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
