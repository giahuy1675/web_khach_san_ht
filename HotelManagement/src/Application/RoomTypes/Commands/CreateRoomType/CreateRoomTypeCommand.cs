using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Application.RoomTypes.Models;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.RoomTypes.Commands.CreateRoomType;

[Authorize(Roles = Roles.Administrator)]
public sealed record CreateRoomTypeCommand(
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
    bool AllowsPets) : IRequest<RoomTypeDto>;

public sealed class CreateRoomTypeCommandHandler(IApplicationDbContext context)
    : IRequestHandler<CreateRoomTypeCommand, RoomTypeDto>
{
    public async Task<RoomTypeDto> Handle(
        CreateRoomTypeCommand request,
        CancellationToken cancellationToken)
    {
        var code = request.Code.Trim().ToLowerInvariant();
        if (await context.RoomTypes.AnyAsync(
                roomType => roomType.Code.ToLower() == code,
                cancellationToken))
        {
            throw new ResourceConflictException("A room type with this code already exists.");
        }

        var roomType = new RoomType
        {
            Code = code,
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            BasePricePerNight = request.BasePricePerNight,
            AreaSqm = request.AreaSqm,
            BedType = request.BedType.Trim(),
            ViewType = request.ViewType.Trim(),
            MaxAdults = request.MaxAdults,
            MaxChildren = request.MaxChildren,
            MaxOccupancy = request.MaxOccupancy,
            AllowsPets = request.AllowsPets
        };

        context.RoomTypes.Add(roomType);
        await context.SaveChangesAsync(cancellationToken);

        return RoomTypeDto.FromEntity(roomType);
    }
}

public sealed class CreateRoomTypeCommandValidator : AbstractValidator<CreateRoomTypeCommand>
{
    public CreateRoomTypeCommandValidator()
    {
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
