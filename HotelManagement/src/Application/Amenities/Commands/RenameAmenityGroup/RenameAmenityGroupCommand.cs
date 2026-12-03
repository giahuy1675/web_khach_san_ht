using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;

namespace HotelManagement.Application.Amenities.Commands.RenameAmenityGroup;

[Authorize(Roles = Roles.Administrator)]
public sealed record RenameAmenityGroupCommand(string Category, string NewCategory) : IRequest;

public sealed class RenameAmenityGroupCommandHandler(IApplicationDbContext context)
    : IRequestHandler<RenameAmenityGroupCommand>
{
    public async Task Handle(RenameAmenityGroupCommand request, CancellationToken cancellationToken)
    {
        var oldKey = request.Category.Trim().ToLowerInvariant();
        var newCategory = request.NewCategory.Trim();
        var newKey = newCategory.ToLowerInvariant();
        var groups = await context.AmenityGroups
            .Where(item => item.Name.ToLower() == oldKey)
            .Take(2)
            .ToListAsync(cancellationToken);

        if (groups.Count == 0)
        {
            throw new NotFoundException("Amenity group", $"Amenity group '{request.Category}' was not found.");
        }
        if (groups.Count > 1)
            throw new ResourceConflictException("Multiple amenity groups have this name. Specify the group ID.");

        if (oldKey != newKey && await context.AmenityGroups.AnyAsync(
                item => item.Name.ToLower() == newKey, cancellationToken))
        {
            throw new ResourceConflictException("An amenity group with this name already exists.");
        }

        groups[0].Name = newCategory;

        await context.SaveChangesAsync(cancellationToken);
    }
}

public sealed class RenameAmenityGroupCommandValidator : AbstractValidator<RenameAmenityGroupCommand>
{
    public RenameAmenityGroupCommandValidator()
    {
        RuleFor(command => command.Category).NotEmpty().MaximumLength(120);
        RuleFor(command => command.NewCategory).NotEmpty().MaximumLength(120);
    }
}
