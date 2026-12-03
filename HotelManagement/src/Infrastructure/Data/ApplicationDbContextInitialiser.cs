using HotelManagement.Domain.Constants;
using HotelManagement.Domain.Entities;
using HotelManagement.Domain.Enums;
using HotelManagement.Domain.ValueObjects;
using HotelManagement.Infrastructure.Identity;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace HotelManagement.Infrastructure.Data;

public static class InitialiserExtensions
{
    public static async Task InitialiseDatabaseAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();

        var initialiser = scope.ServiceProvider.GetRequiredService<ApplicationDbContextInitialiser>();

        await initialiser.InitialiseAsync();
        await initialiser.SeedAsync();
    }
}

public class ApplicationDbContextInitialiser
{
    private readonly ILogger<ApplicationDbContextInitialiser> _logger;
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly IConfiguration _configuration;

    public ApplicationDbContextInitialiser(ILogger<ApplicationDbContextInitialiser> logger, ApplicationDbContext context, UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager, IConfiguration configuration)
    {
        _logger = logger;
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
        _configuration = configuration;
    }

    public async Task InitialiseAsync()
    {
        try
        {
            await _context.Database.MigrateAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while initialising the database.");
            throw;
        }
    }

    public async Task SeedAsync()
    {
        try
        {
            await TrySeedAsync();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }

    public async Task TrySeedAsync()
    {
        // Default roles
        var defaultRoles = new[] { Roles.Administrator, Roles.Receptionist, Roles.Customer };
        foreach (var roleName in defaultRoles)
        {
            if (_roleManager.Roles.All(r => r.Name != roleName))
            {
                await _roleManager.CreateAsync(new IdentityRole(roleName));
            }
        }

        var administratorPassword = _configuration["SeedUsers:AdministratorPassword"];
        if (string.IsNullOrWhiteSpace(administratorPassword))
        {
            _logger.LogInformation("Skipping default administrator because SeedUsers:AdministratorPassword is not configured.");
        }
        else
        {
            var administrator = new ApplicationUser { UserName = "administrator@localhost", Email = "administrator@localhost" };
            if (!_userManager.Users.Any(u => u.UserName == administrator.UserName))
            {
                var createResult = await _userManager.CreateAsync(administrator, administratorPassword);
                if (!createResult.Succeeded)
                {
                    throw new InvalidOperationException($"Failed to create the default administrator: {string.Join(", ", createResult.Errors.Select(error => error.Code))}");
                }

                var roleResult = await _userManager.AddToRoleAsync(administrator, Roles.Administrator);
                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException($"Failed to assign the default administrator role: {string.Join(", ", roleResult.Errors.Select(error => error.Code))}");
                }
            }
        }

        var receptionistPassword = _configuration["SeedUsers:ReceptionistPassword"];
        if (string.IsNullOrWhiteSpace(receptionistPassword))
        {
            _logger.LogInformation("Skipping default receptionist because SeedUsers:ReceptionistPassword is not configured.");
        }
        else
        {
            var receptionist = new ApplicationUser { UserName = "receptionist@localhost", Email = "receptionist@localhost" };
            if (!_userManager.Users.Any(u => u.UserName == receptionist.UserName))
            {
                var createResult = await _userManager.CreateAsync(receptionist, receptionistPassword);
                if (!createResult.Succeeded)
                {
                    throw new InvalidOperationException($"Failed to create the default receptionist: {string.Join(", ", createResult.Errors.Select(error => error.Code))}");
                }

                var roleResult = await _userManager.AddToRoleAsync(receptionist, Roles.Receptionist);
                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException($"Failed to assign the default receptionist role: {string.Join(", ", roleResult.Errors.Select(error => error.Code))}");
                }
            }
        }

        // Default hotel room types and rooms
        if (!_context.RoomTypes.Any())
        {
            var roomTypes = new List<RoomType>
            {
                new()
                {
                    LegacyCode = "standard",
                    Name = "Phòng tiêu chuẩn",
                    Description = "Không gian nghỉ tiện nghi với nội thất hiện đại và cửa sổ rộng đón ánh sáng tự nhiên.",
                    BasePricePerNight = 1200000m,
                    AreaSqm = 28,
                    BedType = "Giường đôi hoặc 2 giường đơn",
                    ViewType = "Tầm nhìn thành phố",
                    MaxAdults = 2,
                    MaxChildren = 1,
                    MaxOccupancy = 2,
                    AllowsPets = false,
                    Rooms =
                    {
                        new Room { RoomNumber = "101", Floor = 1, Status = RoomStatus.Available },
                        new Room { RoomNumber = "102", Floor = 1, Status = RoomStatus.Available }
                    }
                },
                new()
                {
                    LegacyCode = "deluxe",
                    Name = "Phòng cao cấp",
                    Description = "Thêm diện tích thư giãn, phù hợp cho kỳ nghỉ dài ngày với ban công hướng sông.",
                    BasePricePerNight = 1800000m,
                    AreaSqm = 36,
                    BedType = "Giường cỡ King",
                    ViewType = "Tầm nhìn ra sông",
                    MaxAdults = 2,
                    MaxChildren = 1,
                    MaxOccupancy = 3,
                    AllowsPets = false,
                    Rooms =
                    {
                        new Room { RoomNumber = "201", Floor = 2, Status = RoomStatus.Available },
                        new Room { RoomNumber = "202", Floor = 2, Status = RoomStatus.Available }
                    }
                },
                new()
                {
                    LegacyCode = "family",
                    Name = "Phòng gia đình",
                    Description = "Nơi ở thoải mái cho gia đình với hai khu vực nghỉ, ghế sofa và tiện ích cho trẻ em.",
                    BasePricePerNight = 2500000m,
                    AreaSqm = 48,
                    BedType = "Giường cỡ King và 2 giường đơn",
                    ViewType = "Tầm nhìn ra vườn",
                    MaxAdults = 2,
                    MaxChildren = 2,
                    MaxOccupancy = 4,
                    AllowsPets = true,
                    Rooms =
                    {
                        new Room { RoomNumber = "301", Floor = 3, Status = RoomStatus.Available }
                    }
                },
                new()
                {
                    LegacyCode = "river-view",
                    Name = "Phòng hướng sông",
                    Description = "Cửa kính lớn hướng thẳng ra dòng sông, đón bình minh và hoàng hôn ngay từ giường ngủ.",
                    BasePricePerNight = 2100000m,
                    AreaSqm = 34,
                    BedType = "Giường cỡ King",
                    ViewType = "Tầm nhìn ra sông",
                    MaxAdults = 2,
                    MaxChildren = 0,
                    MaxOccupancy = 2,
                    AllowsPets = false,
                    Rooms =
                    {
                        new Room { RoomNumber = "302", Floor = 3, Status = RoomStatus.Available }
                    }
                },
                new()
                {
                    LegacyCode = "junior-suite",
                    Name = "Junior Suite",
                    Description = "Không gian rộng rãi với khu vực tiếp khách tách biệt, ghế sofa và bàn ăn nhỏ.",
                    BasePricePerNight = 3200000m,
                    AreaSqm = 52,
                    BedType = "Giường cỡ King",
                    ViewType = "Tầm nhìn thành phố và sông",
                    MaxAdults = 2,
                    MaxChildren = 1,
                    MaxOccupancy = 3,
                    AllowsPets = false,
                    Rooms =
                    {
                        new Room { RoomNumber = "401", Floor = 4, Status = RoomStatus.Available }
                    }
                },
                new()
                {
                    LegacyCode = "executive-suite",
                    Name = "Executive Suite",
                    Description = "Căn suite cao cấp nhất với phòng khách riêng, phòng ngủ rộng và bồn tắm nhìn ra toàn cảnh Hà Tiên.",
                    BasePricePerNight = 4800000m,
                    AreaSqm = 78,
                    BedType = "Giường cỡ King và sofa giường",
                    ViewType = "Toàn cảnh thành phố",
                    MaxAdults = 3,
                    MaxChildren = 1,
                    MaxOccupancy = 4,
                    AllowsPets = true,
                    Rooms =
                    {
                        new Room { RoomNumber = "501", Floor = 5, Status = RoomStatus.Available }
                    }
                }
            };

            _context.RoomTypes.AddRange(roomTypes);
            await _context.SaveChangesAsync();
        }

        await SeedDemoBookingsAsync();

        if (!_context.DiscountCodes.Any())
        {
            _context.DiscountCodes.Add(new DiscountCode
            {
                Code = "RIVER10",
                Description = "Ưu đãi 10% dành cho khách đặt phòng trực tuyến",
                DiscountType = DiscountType.Percentage,
                DiscountValue = 10m,
                ValidFrom = DateTimeOffset.UtcNow.AddDays(-1),
                ValidTo = DateTimeOffset.UtcNow.AddYears(1),
                IsActive = true
            });

            await _context.SaveChangesAsync();
        }

        // Default data
        // Seed, if necessary
        if (!_context.TodoLists.Any())
        {
            _context.TodoLists.Add(new TodoList
            {
                Title = "Tasks",
                Colour = Colour.Green,
                Items =
                {
                    new TodoItem { Title = "Make a todo list 📃" },
                    new TodoItem { Title = "Check off the first item ✅" },
                    new TodoItem { Title = "Realise you've already done two things on the list! 🤯"},
                    new TodoItem { Title = "Reward yourself with a nice, long nap 🏆" },
                }
            });

            await _context.SaveChangesAsync();
        }
    }

    private async Task SeedDemoBookingsAsync()
    {
        if (_context.Bookings.Any())
        {
            return;
        }

        var roomTypes = await _context.RoomTypes
            .Where(roomType => roomType.LegacyCode == "standard"
                || roomType.LegacyCode == "deluxe"
                || roomType.LegacyCode == "family")
            .ToDictionaryAsync(roomType => roomType.LegacyCode!);
        var rooms = await _context.Rooms
            .Include(room => room.RoomType)
            .Where(room => room.RoomNumber == "101"
                || room.RoomNumber == "201"
                || room.RoomNumber == "301")
            .ToDictionaryAsync(room => room.RoomNumber);

        if (!roomTypes.ContainsKey("standard")
            || !roomTypes.ContainsKey("deluxe")
            || !roomTypes.ContainsKey("family")
            || !rooms.ContainsKey("101")
            || !rooms.ContainsKey("201")
            || !rooms.ContainsKey("301")
            || rooms["101"].RoomType.LegacyCode != "standard"
            || rooms["201"].RoomType.LegacyCode != "deluxe"
            || rooms["301"].RoomType.LegacyCode != "family"
            || rooms["101"].Status != RoomStatus.Available
            || rooms["201"].Status != RoomStatus.Available
            || rooms["301"].Status != RoomStatus.Available)
        {
            _logger.LogInformation("Skipping demo bookings because the default room types or rooms are unavailable.");
            return;
        }

        var today = DateOnly.FromDateTime(DateTime.Today);
        var standard = roomTypes["standard"];
        var deluxe = roomTypes["deluxe"];
        var family = roomTypes["family"];

        var bookings = new[]
        {
            CreateDemoBooking(
                "DEMO-BOOKING-001",
                new Guest
                {
                    FullName = "Nguyen Minh Anh",
                    PhoneNumber = "+84900000001",
                    Email = "minh.anh@example.test"
                },
                today,
                today.AddDays(2),
                adults: 2,
                children: 1,
                petsIncluded: false,
                BookingStatus.CheckedIn,
                family,
                rooms["301"],
                "Khách đang lưu trú - dữ liệu demo.",
                checkedInAt: DateTimeOffset.UtcNow),
            CreateDemoBooking(
                "DEMO-BOOKING-002",
                new Guest
                {
                    FullName = "Tran Gia Bao",
                    PhoneNumber = "+84900000002",
                    Email = "gia.bao@example.test"
                },
                today.AddDays(3),
                today.AddDays(5),
                adults: 2,
                children: 0,
                petsIncluded: false,
                BookingStatus.Confirmed,
                deluxe,
                rooms["201"]),
            CreateDemoBooking(
                "DEMO-BOOKING-003",
                new Guest
                {
                    FullName = "Le Thu Ha",
                    PhoneNumber = "+84900000003",
                    Email = "thu.ha@example.test"
                },
                today.AddDays(6),
                today.AddDays(8),
                adults: 1,
                children: 0,
                petsIncluded: false,
                BookingStatus.Pending,
                standard),
            CreateDemoBooking(
                "DEMO-BOOKING-004",
                new Guest
                {
                    FullName = "Pham Quoc Huy",
                    PhoneNumber = "+84900000004",
                    Email = "quoc.huy@example.test"
                },
                today.AddDays(-3),
                today.AddDays(-1),
                adults: 2,
                children: 0,
                petsIncluded: false,
                BookingStatus.CheckedOut,
                standard,
                rooms["101"],
                checkedInAt: new DateTimeOffset(
                    today.AddDays(-3).ToDateTime(new TimeOnly(7, 0), DateTimeKind.Utc)),
                checkedOutAt: new DateTimeOffset(
                    today.AddDays(-1).ToDateTime(new TimeOnly(5, 0), DateTimeKind.Utc))),
            CreateDemoBooking(
                "DEMO-BOOKING-005",
                new Guest
                {
                    FullName = "Vo Ngoc Mai",
                    PhoneNumber = "+84900000005",
                    Email = "ngoc.mai@example.test"
                },
                today.AddDays(10),
                today.AddDays(12),
                adults: 2,
                children: 0,
                petsIncluded: false,
                BookingStatus.Cancelled,
                standard)
        };

        rooms["301"].Status = RoomStatus.Occupied;
        _context.Bookings.AddRange(bookings);
        await _context.SaveChangesAsync();
    }

    private static Booking CreateDemoBooking(
        string bookingCode,
        Guest guest,
        DateOnly checkInDate,
        DateOnly checkOutDate,
        int adults,
        int children,
        bool petsIncluded,
        BookingStatus status,
        RoomType roomType,
        Room? room = null,
        string? specialRequests = null,
        DateTimeOffset? checkedInAt = null,
        DateTimeOffset? checkedOutAt = null)
    {
        var nights = checkOutDate.DayNumber - checkInDate.DayNumber;
        var total = roomType.BasePricePerNight * nights;

        return new Booking
        {
            BookingCode = bookingCode,
            Guest = guest,
            CheckInDate = checkInDate,
            CheckOutDate = checkOutDate,
            CheckedInAt = checkedInAt,
            CheckedOutAt = checkedOutAt,
            Adults = adults,
            Children = children,
            PetsIncluded = petsIncluded,
            Status = status,
            SubTotal = total,
            TotalAmount = total,
            BookingRooms =
            {
                new BookingRoom
                {
                    RoomType = roomType,
                    Room = room,
                    PricePerNight = roomType.BasePricePerNight,
                    Nights = nights
                }
            },
            SpecialRequests = specialRequests
        };
    }
}
