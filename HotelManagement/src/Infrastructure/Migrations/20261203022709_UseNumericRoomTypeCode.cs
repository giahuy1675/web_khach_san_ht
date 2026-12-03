using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelManagement.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UseNumericRoomTypeCode : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Code",
                table: "RoomTypes",
                newName: "LegacyCode");

            migrationBuilder.RenameIndex(
                name: "IX_RoomTypes_Code",
                table: "RoomTypes",
                newName: "IX_RoomTypes_LegacyCode");

            migrationBuilder.AlterColumn<string>(
                name: "LegacyCode",
                table: "RoomTypes",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "character varying(64)",
                oldMaxLength: 64);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM "RoomTypes" WHERE "LegacyCode" IS NULL) THEN
                        RAISE EXCEPTION 'Cannot revert numeric room type codes while room types without legacy codes exist.';
                    END IF;
                END $$;
                """);

            migrationBuilder.AlterColumn<string>(
                name: "LegacyCode",
                table: "RoomTypes",
                type: "character varying(64)",
                maxLength: 64,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(64)",
                oldMaxLength: 64,
                oldNullable: true);

            migrationBuilder.RenameColumn(
                name: "LegacyCode",
                table: "RoomTypes",
                newName: "Code");

            migrationBuilder.RenameIndex(
                name: "IX_RoomTypes_LegacyCode",
                table: "RoomTypes",
                newName: "IX_RoomTypes_Code");
        }
    }
}
