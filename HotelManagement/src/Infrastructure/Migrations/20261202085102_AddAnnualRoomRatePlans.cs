using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace HotelManagement.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddAnnualRoomRatePlans : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AnnualRatePlans",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Year = table.Column<int>(type: "integer", nullable: false),
                    Version = table.Column<int>(type: "integer", nullable: false),
                    Status = table.Column<int>(type: "integer", nullable: false),
                    PublishedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    Created = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: true),
                    LastModified = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    LastModifiedBy = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AnnualRatePlans", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "BookingRoomNightlyRates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    BookingRoomId = table.Column<int>(type: "integer", nullable: false),
                    StayDate = table.Column<DateOnly>(type: "date", nullable: false),
                    SeasonName = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    PricePerNight = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BookingRoomNightlyRates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_BookingRoomNightlyRates_BookingRooms_BookingRoomId",
                        column: x => x.BookingRoomId,
                        principalTable: "BookingRooms",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RoomRateSeasons",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    AnnualRatePlanId = table.Column<int>(type: "integer", nullable: false),
                    Name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomRateSeasons", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RoomRateSeasons_AnnualRatePlans_AnnualRatePlanId",
                        column: x => x.AnnualRatePlanId,
                        principalTable: "AnnualRatePlans",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "SeasonDateRanges",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoomRateSeasonId = table.Column<int>(type: "integer", nullable: false),
                    StartDate = table.Column<DateOnly>(type: "date", nullable: false),
                    EndDate = table.Column<DateOnly>(type: "date", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SeasonDateRanges", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SeasonDateRanges_RoomRateSeasons_RoomRateSeasonId",
                        column: x => x.RoomRateSeasonId,
                        principalTable: "RoomRateSeasons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "SeasonRoomTypeRates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    RoomRateSeasonId = table.Column<int>(type: "integer", nullable: false),
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    PricePerNight = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SeasonRoomTypeRates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SeasonRoomTypeRates_RoomRateSeasons_RoomRateSeasonId",
                        column: x => x.RoomRateSeasonId,
                        principalTable: "RoomRateSeasons",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_SeasonRoomTypeRates_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AnnualRatePlans_Year",
                table: "AnnualRatePlans",
                column: "Year",
                unique: true,
                filter: "\"Status\" = 1");

            migrationBuilder.CreateIndex(
                name: "IX_AnnualRatePlans_Year_Version",
                table: "AnnualRatePlans",
                columns: new[] { "Year", "Version" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_BookingRoomNightlyRates_BookingRoomId_StayDate",
                table: "BookingRoomNightlyRates",
                columns: new[] { "BookingRoomId", "StayDate" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_RoomRateSeasons_AnnualRatePlanId",
                table: "RoomRateSeasons",
                column: "AnnualRatePlanId");

            migrationBuilder.CreateIndex(
                name: "IX_SeasonDateRanges_RoomRateSeasonId_StartDate",
                table: "SeasonDateRanges",
                columns: new[] { "RoomRateSeasonId", "StartDate" });

            migrationBuilder.CreateIndex(
                name: "IX_SeasonRoomTypeRates_RoomRateSeasonId_RoomTypeId",
                table: "SeasonRoomTypeRates",
                columns: new[] { "RoomRateSeasonId", "RoomTypeId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SeasonRoomTypeRates_RoomTypeId",
                table: "SeasonRoomTypeRates",
                column: "RoomTypeId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BookingRoomNightlyRates");

            migrationBuilder.DropTable(
                name: "SeasonDateRanges");

            migrationBuilder.DropTable(
                name: "SeasonRoomTypeRates");

            migrationBuilder.DropTable(
                name: "RoomRateSeasons");

            migrationBuilder.DropTable(
                name: "AnnualRatePlans");
        }
    }
}
