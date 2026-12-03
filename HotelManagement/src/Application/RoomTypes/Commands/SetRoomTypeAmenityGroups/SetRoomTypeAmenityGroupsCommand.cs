using FluentValidation.Results;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenityGroups;

[Authorize(Roles = Roles.Administrator)]
public sealed record SetRoomTypeAmenityGroupsCommand(int RoomTypeId, int[] GroupIds) : IRequest;

public sealed class SetRoomTypeAmenityGroupsCommandHandler(IApplicationDbContext context)
    : IRequestHandler<SetRoomTypeAmenityGroupsCommand>
{
    public async Task Handle(SetRoomTypeAmenityGroupsCommand request, CancellationToken cancellationToken)
    {
        if (!await context.RoomTypes.AnyAsync(item => item.Id == request.RoomTypeId, cancellationToken))
            throw new NotFoundException(nameof(RoomType), $"Room type with ID '{request.RoomTypeId}' was not found.");

        var groups = await context.AmenityGroups
            .Where(item => request.GroupIds.Contains(item.Id))
            .Select(item => item.Id)
            .ToListAsync(cancellationToken);
        if (groups.Count != request.GroupIds.Length)
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(
                [new ValidationFailure(nameof(request.GroupIds), "One or more group IDs do not exist.")]);

        if (await context.RoomTypeAmenityGroups.AnyAsync(
                link => request.GroupIds.Contains(link.AmenityGroupId)
                    && link.RoomTypeId != request.RoomTypeId, cancellationToken))
            throw new ResourceConflictException("An amenity group is already assigned to another room type.");

        var links = await context.RoomTypeAmenityGroups
            .Where(link => link.RoomTypeId == request.RoomTypeId)
            .ToListAsync(cancellationToken);
        var requested = request.GroupIds.ToHashSet();
        var current = links.Select(link => link.AmenityGroupId).ToHashSet();
        context.RoomTypeAmenityGroups.RemoveRange(links.Where(link => !requested.Contains(link.AmenityGroupId)));
        context.RoomTypeAmenityGroups.AddRange(groups.Where(id => !current.Contains(id))
            .Select(id => new RoomTypeAmenityGroup { RoomTypeId = request.RoomTypeId, AmenityGroupId = id }));
        await context.SaveChangesAsync(cancellationToken);
    }
}

public sealed class SetRoomTypeAmenityGroupsCommandValidator : AbstractValidator<SetRoomTypeAmenityGroupsCommand>
{
    public SetRoomTypeAmenityGroupsCommandValidator()
    {
        RuleFor(command => command.RoomTypeId).GreaterThan(0);
        RuleFor(command => command.GroupIds)
            .NotNull()
            .Must(ids => ids is not null && ids.Length <= 100 && ids.Distinct().Count() == ids.Length)
            .WithMessage("At most 100 unique group IDs are allowed.");
        RuleForEach(command => command.GroupIds).GreaterThan(0);
    }
}
