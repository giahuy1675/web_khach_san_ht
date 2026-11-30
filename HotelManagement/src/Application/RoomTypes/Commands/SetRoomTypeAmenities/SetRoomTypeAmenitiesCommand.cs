using FluentValidation.Results;
using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Commands.SetRoomTypeAmenities;

[Authorize(Roles = Roles.Administrator)]
public sealed record SetRoomTypeAmenitiesCommand(int RoomTypeId, int[] AmenityIds)
    : IRequest<IReadOnlyList<AmenityDto>>;

public sealed class SetRoomTypeAmenitiesCommandHandler(IApplicationDbContext context)
    : IRequestHandler<SetRoomTypeAmenitiesCommand, IReadOnlyList<AmenityDto>>
{
    public async Task<IReadOnlyList<AmenityDto>> Handle(
        SetRoomTypeAmenitiesCommand request,
        CancellationToken cancellationToken)
    {
        var roomTypeExists = await context.RoomTypes
            .AnyAsync(roomType => roomType.Id == request.RoomTypeId, cancellationToken);

        if (!roomTypeExists)
        {
            throw new NotFoundException(
                nameof(RoomType),
                $"Room type with ID '{request.RoomTypeId}' was not found.");
        }

        var amenities = await context.Amenities
            .Where(amenity => request.AmenityIds.Contains(amenity.Id))
            .ToListAsync(cancellationToken);

        if (amenities.Count != request.AmenityIds.Length)
        {
            throw new HotelManagement.Application.Common.Exceptions.ValidationException(
            [
                new ValidationFailure(
                    nameof(request.AmenityIds),
                    "One or more amenity IDs do not exist.")
            ]);
        }

        var currentLinks = await context.RoomTypeAmenities
            .Where(link => link.RoomTypeId == request.RoomTypeId)
            .ToListAsync(cancellationToken);

        var requestedAmenityIds = request.AmenityIds.ToHashSet();
        var currentAmenityIds = currentLinks
            .Select(link => link.AmenityId)
            .ToHashSet();

        context.RoomTypeAmenities.RemoveRange(
            currentLinks.Where(link => !requestedAmenityIds.Contains(link.AmenityId)));

        context.RoomTypeAmenities.AddRange(
            amenities
                .Where(amenity => !currentAmenityIds.Contains(amenity.Id))
                .Select(amenity => new RoomTypeAmenity
                {
                    RoomTypeId = request.RoomTypeId,
                    AmenityId = amenity.Id
                }));

        await context.SaveChangesAsync(cancellationToken);

        return amenities
            .OrderBy(amenity => amenity.Category)
            .ThenBy(amenity => amenity.Name)
            .Select(AmenityDto.FromEntity)
            .ToList();
    }
}

public sealed class SetRoomTypeAmenitiesCommandValidator
    : AbstractValidator<SetRoomTypeAmenitiesCommand>
{
    public SetRoomTypeAmenitiesCommandValidator()
    {
        RuleFor(command => command.RoomTypeId).GreaterThan(0);
        RuleFor(command => command.AmenityIds)
            .NotNull()
            .Must(ids => ids is not null && ids.Length <= 100)
            .WithMessage("A room type can have at most 100 amenities.")
            .Must(ids => ids is not null && ids.Distinct().Count() == ids.Length)
            .WithMessage("Amenity IDs must not contain duplicates.");
        RuleForEach(command => command.AmenityIds).GreaterThan(0);
    }
}
