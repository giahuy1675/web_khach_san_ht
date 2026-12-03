using HotelManagement.Application.Common.Exceptions;
using HotelManagement.Application.Common.Interfaces;
using HotelManagement.Application.Common.Security;
using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace HotelManagement.Application.CloudinaryImages.Commands;

[Authorize(Roles = Roles.Administrator)]
public sealed record DeleteCloudinaryImageCommand(int Id) : IRequest;

public sealed class DeleteCloudinaryImageCommandHandler(
    IApplicationDbContext context,
    ICloudinaryImageService cloudinary) : IRequestHandler<DeleteCloudinaryImageCommand>
{
    public async Task Handle(
        DeleteCloudinaryImageCommand request,
        CancellationToken cancellationToken)
    {
        var image = await context.CloudinaryImages
            .FirstOrDefaultAsync(item => item.Id == request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(CloudinaryImage), request.Id.ToString());

        await cloudinary.DeleteAsync(image.PublicId, cancellationToken);
        context.CloudinaryImages.Remove(image);
        await context.SaveChangesAsync(cancellationToken);
    }
}
