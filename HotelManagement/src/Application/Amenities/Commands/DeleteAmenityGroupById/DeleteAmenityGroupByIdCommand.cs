using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Commands.DeleteAmenityGroupById;

[Authorize(Roles = Roles.Administrator)]
public sealed record DeleteAmenityGroupByIdCommand(int Id) : IRequest;

public sealed class DeleteAmenityGroupByIdCommandHandler(IApplicationDbContext context)
    : IRequestHandler<DeleteAmenityGroupByIdCommand>
{
    public async Task Handle(DeleteAmenityGroupByIdCommand request, CancellationToken cancellationToken)
    {
        var group = await context.AmenityGroups.FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(AmenityGroup), $"Amenity group with ID '{request.Id}' was not found.");
        if (await context.RoomTypeAmenityGroups.AnyAsync(link => link.AmenityGroupId == group.Id, cancellationToken))
            throw new ResourceConflictException("Remove this group from its room type before deleting it.");

        context.AmenityGroups.Remove(group);
        await context.SaveChangesAsync(cancellationToken);
    }
}

public sealed class DeleteAmenityGroupByIdCommandValidator : AbstractValidator<DeleteAmenityGroupByIdCommand>
{
    public DeleteAmenityGroupByIdCommandValidator() => RuleFor(command => command.Id).GreaterThan(0);
}
