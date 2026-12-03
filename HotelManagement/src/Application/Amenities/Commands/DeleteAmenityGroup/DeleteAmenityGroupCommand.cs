using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Application.Amenities.Commands.DeleteAmenityGroupById;

namespace HotelManagement.Application.Amenities.Commands.DeleteAmenityGroup;

[Authorize(Roles = Roles.Administrator)]
public sealed record DeleteAmenityGroupCommand(string Category) : IRequest;

public sealed class DeleteAmenityGroupCommandHandler(IApplicationDbContext context)
    : IRequestHandler<DeleteAmenityGroupCommand>
{
    public async Task Handle(DeleteAmenityGroupCommand request, CancellationToken cancellationToken)
    {
        var categoryKey = request.Category.Trim().ToLowerInvariant();
        var groups = await context.AmenityGroups
            .Where(item => item.Name.ToLower() == categoryKey)
            .Select(item => item.Id)
            .Take(2)
            .ToListAsync(cancellationToken);

        if (groups.Count == 0)
        {
            throw new NotFoundException("Amenity group", $"Amenity group '{request.Category}' was not found.");
        }

        if (groups.Count > 1)
            throw new ResourceConflictException("Multiple amenity groups have this name. Specify the group ID.");
        await new DeleteAmenityGroupByIdCommandHandler(context)
            .Handle(new DeleteAmenityGroupByIdCommand(groups[0]), cancellationToken);
    }
}

public sealed class DeleteAmenityGroupCommandValidator : AbstractValidator<DeleteAmenityGroupCommand>
{
    public DeleteAmenityGroupCommandValidator()
    {
        RuleFor(command => command.Category).NotEmpty().MaximumLength(120);
    }
}
