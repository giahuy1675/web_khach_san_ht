using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace HotelManagement.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddKiotVietBookingSyncAndMappings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "KiotVietOrderCode",
                table: "Bookings",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "KiotVietOrderUuid",
                table: "Bookings",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "KiotVietSyncError",
                table: "Bookings",
                type: "character varying(1000)",
                maxLength: 1000,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "KiotVietSyncedAt",
                table: "Bookings",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "KiotVietRoomClassMappings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    KiotVietIntegrationConfigId = table.Column<int>(type: "integer", nullable: false),
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    KiotVietBranchId = table.Column<int>(type: "integer", nullable: false),
                    KiotVietRoomClassId = table.Column<int>(type: "integer", nullable: false),
                    KiotVietRoomClassName = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    KiotVietRoomClassVersion = table.Column<int>(type: "integer", nullable: false),
                    Created = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    CreatedBy = table.Column<string>(type: "text", nullable: true),
                    LastModified = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    LastModifiedBy = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KiotVietRoomClassMappings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_KiotVietRoomClassMappings_KiotVietIntegrationConfigs_KiotVi~",
                        column: x => x.KiotVietIntegrationConfigId,
                        principalTable: "KiotVietIntegrationConfigs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_KiotVietRoomClassMappings_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_KiotVietRoomClassMappings_KiotVietIntegrationConfigId_RoomT~",
                table: "KiotVietRoomClassMappings",
                columns: new[] { "KiotVietIntegrationConfigId", "RoomTypeId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_KiotVietRoomClassMappings_RoomTypeId",
                table: "KiotVietRoomClassMappings",
                column: "RoomTypeId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KiotVietRoomClassMappings");

            migrationBuilder.DropColumn(
                name: "KiotVietOrderCode",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "KiotVietOrderUuid",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "KiotVietSyncError",
                table: "Bookings");

            migrationBuilder.DropColumn(
                name: "KiotVietSyncedAt",
                table: "Bookings");
        }
    }
}
