using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Commands.UpdateRoomType;

[Authorize(Roles = Roles.Administrator)]
public sealed record UpdateRoomTypeCommand(
    int Id,
    string Code,
    string Name,
    string Description,
    decimal BasePricePerNight,
    int AreaSqm,
    string BedType,
    string ViewType,
    int MaxAdults,
    int MaxChildren,
    int MaxOccupancy,
    bool AllowsPets,
    bool IsActive) : IRequest<RoomTypeDto>;

public sealed class UpdateRoomTypeCommandHandler(IApplicationDbContext context)
    : IRequestHandler<UpdateRoomTypeCommand, RoomTypeDto>
{
    public async Task<RoomTypeDto> Handle(
        UpdateRoomTypeCommand request,
        CancellationToken cancellationToken)
    {
        var roomType = await context.RoomTypes
            .Include(item => item.Rooms)
            .Include(item => item.Amenities)
                .ThenInclude(link => link.Amenity)
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken);

        if (roomType is null)
        {
            throw new NotFoundException(
                nameof(RoomType),
                $"Room type with ID '{request.Id}' was not found.");
        }

        var code = request.Code.Trim().ToLowerInvariant();
        if (await context.RoomTypes.AnyAsync(
                item => item.Id != request.Id && item.Code.ToLower() == code,
                cancellationToken))
        {
            throw new ResourceConflictException("A room type with this code already exists.");
        }

        roomType.Code = code;
        roomType.Name = request.Name.Trim();
        roomType.Description = request.Description.Trim();
        roomType.BasePricePerNight = request.BasePricePerNight;
        roomType.AreaSqm = request.AreaSqm;
        roomType.BedType = request.BedType.Trim();
        roomType.ViewType = request.ViewType.Trim();
        roomType.MaxAdults = request.MaxAdults;
        roomType.MaxChildren = request.MaxChildren;
        roomType.MaxOccupancy = request.MaxOccupancy;
        roomType.AllowsPets = request.AllowsPets;
        roomType.IsActive = request.IsActive;

        await context.SaveChangesAsync(cancellationToken);
        return RoomTypeDto.FromEntity(roomType);
    }
}

public sealed class UpdateRoomTypeCommandValidator : AbstractValidator<UpdateRoomTypeCommand>
{
    public UpdateRoomTypeCommandValidator()
    {
        RuleFor(command => command.Id).GreaterThan(0);
        RuleFor(command => command.Code).NotEmpty().MaximumLength(64);
        RuleFor(command => command.Name).NotEmpty().MaximumLength(200);
        RuleFor(command => command.Description).NotEmpty().MaximumLength(2000);
        RuleFor(command => command.BasePricePerNight).GreaterThan(0);
        RuleFor(command => command.AreaSqm).GreaterThan(0);
        RuleFor(command => command.BedType).NotEmpty().MaximumLength(150);
        RuleFor(command => command.ViewType).NotEmpty().MaximumLength(150);
        RuleFor(command => command.MaxAdults).GreaterThan(0);
        RuleFor(command => command.MaxChildren).GreaterThanOrEqualTo(0);
        RuleFor(command => command.MaxOccupancy)
            .GreaterThanOrEqualTo(command => command.MaxAdults);
    }
}
