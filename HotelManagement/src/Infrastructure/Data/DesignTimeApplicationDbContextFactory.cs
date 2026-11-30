using Microsoft.Extensions.Configuration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using SharedServices = HotelManagement.Shared.Services;

namespace HotelManagement.Infrastructure.Data;

internal sealed class DesignTimeApplicationDbContextFactory
    : IDesignTimeDbContextFactory<ApplicationDbContext>
{
    public ApplicationDbContext CreateDbContext(string[] args)
    {
        var configuration = new ConfigurationBuilder()
            .AddUserSecrets<DesignTimeApplicationDbContextFactory>(optional: true)
            .AddEnvironmentVariables()
            .Build();

        var databaseName = SharedServices.Database;
        var connectionString = configuration.GetConnectionString(databaseName)
            ?? throw new InvalidOperationException(
                $"Connection string '{databaseName}' was not found in User Secrets or environment variables.");

        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        return new ApplicationDbContext(options);
    }
}
