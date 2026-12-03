using HotelManagement.Application.Amenities.Models;
using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;

namespace HotelManagement.Application.Amenities.Commands.SaveAmenityGroup;

public sealed record AmenityGroupItemInput(int? Id, string Name);

[Authorize(Roles = Roles.Administrator)]
public sealed record SaveAmenityGroupCommand(
    int? Id, string Name, string IconName, IReadOnlyList<AmenityGroupItemInput> Items)
    : IRequest<AmenityGroupDto>;

public sealed class SaveAmenityGroupCommandHandler(IApplicationDbContext context)
    : IRequestHandler<SaveAmenityGroupCommand, AmenityGroupDto>
{
    public async Task<AmenityGroupDto> Handle(SaveAmenityGroupCommand request, CancellationToken cancellationToken)
    {
        var name = request.Name.Trim();

        AmenityGroup group;
        if (request.Id is int id)
        {
            group = await context.AmenityGroups.Include(item => item.Amenities)
                .Include(item => item.RoomTypes)
                .FirstOrDefaultAsync(item => item.Id == id, cancellationToken)
                ?? throw new NotFoundException(nameof(AmenityGroup), $"Amenity group with ID '{id}' was not found.");
        }
        else
        {
            group = new AmenityGroup();
            context.AmenityGroups.Add(group);
        }

        var submittedIds = request.Items.Where(item => item.Id.HasValue).Select(item => item.Id!.Value).ToHashSet();
        if (submittedIds.Any(id => group.Amenities.All(item => item.Id != id)))
            throw new ResourceConflictException("An amenity no longer belongs to this group.");

        var removed = group.Amenities.Where(item => !submittedIds.Contains(item.Id)).ToList();
        context.Amenities.RemoveRange(removed);
        foreach (var item in removed) group.Amenities.Remove(item);
        foreach (var item in request.Items)
        {
            if (item.Id is int itemId)
                group.Amenities.Single(existing => existing.Id == itemId).Name = item.Name.Trim();
            else
                group.Amenities.Add(new Amenity { Name = item.Name.Trim(), AmenityGroup = group });
        }

        group.Name = name;
        group.IconName = request.IconName.Trim();
        await context.SaveChangesAsync(cancellationToken);
        return AmenityGroupDto.FromEntity(group);
    }
}

public sealed class SaveAmenityGroupCommandValidator : AbstractValidator<SaveAmenityGroupCommand>
{
    public SaveAmenityGroupCommandValidator()
    {
        RuleFor(command => command.Id).GreaterThan(0).When(command => command.Id.HasValue);
        RuleFor(command => command.Name).NotEmpty().MaximumLength(120);
        RuleFor(command => command.IconName).NotEmpty().MaximumLength(50);
        RuleFor(command => command.Items)
            .NotNull()
            .Must(items => items is { Count: > 0 and <= 100 })
            .WithMessage("A group must contain between 1 and 100 amenities.")
            .Must(items => items is not null && items.All(item => item is not null) &&
                items.Where(item => item.Id.HasValue).Select(item => item.Id).Distinct().Count()
                    == items.Count(item => item.Id.HasValue))
            .WithMessage("Amenity IDs must be unique.")
            .Must(items => items is not null &&
                items.All(item => item is not null && item.Name is not null) &&
                items.Select(item => item.Name.Trim()).Distinct(StringComparer.OrdinalIgnoreCase).Count() == items.Count)
            .WithMessage("Amenity names must be unique within the group.");
        RuleForEach(command => command.Items).NotNull().ChildRules(item =>
        {
            item.RuleFor(value => value.Id).GreaterThan(0).When(value => value.Id.HasValue);
            item.RuleFor(value => value.Name).NotEmpty().MaximumLength(200);
        });
    }
}
