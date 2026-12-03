using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Commands.DeleteAmenity;

[Authorize(Roles = Roles.Administrator)]
public sealed record DeleteAmenityCommand(int Id) : IRequest;

public sealed class DeleteAmenityCommandHandler(IApplicationDbContext context)
    : IRequestHandler<DeleteAmenityCommand>
{
    public async Task Handle(DeleteAmenityCommand request, CancellationToken cancellationToken)
    {
        var amenity = await context.Amenities
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (amenity is null)
        {
            throw new NotFoundException(
                nameof(Amenity),
                $"Amenity with ID '{request.Id}' was not found.");
        }

        if (!await context.Amenities.AnyAsync(
                item => item.AmenityGroupId == amenity.AmenityGroupId && item.Id != amenity.Id,
                cancellationToken))
        {
            throw new ResourceConflictException(
                "A group must contain at least one amenity; delete the group instead.");
        }

        context.Amenities.Remove(amenity);
        await context.SaveChangesAsync(cancellationToken);
    }
}

public sealed class DeleteAmenityCommandValidator : AbstractValidator<DeleteAmenityCommand>
{
    public DeleteAmenityCommandValidator()
    {
        RuleFor(command => command.Id).GreaterThan(0);
    }
}
