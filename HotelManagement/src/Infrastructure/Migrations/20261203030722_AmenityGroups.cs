using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace HotelManagement.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AmenityGroups : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "AmenityGroupId",
                table: "Amenities",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AmenityGroups",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    IconName = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AmenityGroups", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RoomTypeAmenityGroups",
                columns: table => new
                {
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    AmenityGroupId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomTypeAmenityGroups", x => new { x.RoomTypeId, x.AmenityGroupId });
                    table.ForeignKey(
                        name: "FK_RoomTypeAmenityGroups_AmenityGroups_AmenityGroupId",
                        column: x => x.AmenityGroupId,
                        principalTable: "AmenityGroups",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_RoomTypeAmenityGroups_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.Sql("""
                INSERT INTO "AmenityGroups" ("Name", "IconName")
                SELECT MIN(BTRIM("Category")), NULL
                FROM "Amenities"
                GROUP BY LOWER(BTRIM("Category"));

                UPDATE "Amenities" AS a
                SET "AmenityGroupId" = g."Id"
                FROM "AmenityGroups" AS g
                WHERE LOWER(BTRIM(a."Category")) = LOWER(g."Name");

                INSERT INTO "RoomTypeAmenityGroups" ("RoomTypeId", "AmenityGroupId")
                SELECT DISTINCT r."RoomTypeId", a."AmenityGroupId"
                FROM "RoomTypeAmenities" AS r
                JOIN "Amenities" AS a ON a."Id" = r."AmenityId";
                """);

            migrationBuilder.DropTable(name: "RoomTypeAmenities");
            migrationBuilder.DropColumn(name: "Category", table: "Amenities");
            migrationBuilder.AlterColumn<int>(
                name: "AmenityGroupId",
                table: "Amenities",
                type: "integer",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Amenities_AmenityGroupId",
                table: "Amenities",
                column: "AmenityGroupId");

            migrationBuilder.CreateIndex(
                name: "IX_AmenityGroups_Name",
                table: "AmenityGroups",
                column: "Name",
                unique: true);

            migrationBuilder.Sql("""
                CREATE UNIQUE INDEX "IX_AmenityGroups_Name_CaseInsensitive"
                ON "AmenityGroups" (LOWER("Name"));
                """);

            migrationBuilder.CreateIndex(
                name: "IX_RoomTypeAmenityGroups_AmenityGroupId",
                table: "RoomTypeAmenityGroups",
                column: "AmenityGroupId");

            migrationBuilder.AddForeignKey(
                name: "FK_Amenities_AmenityGroups_AmenityGroupId",
                table: "Amenities",
                column: "AmenityGroupId",
                principalTable: "AmenityGroups",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Category",
                table: "Amenities",
                type: "character varying(120)",
                maxLength: 120,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "RoomTypeAmenities",
                columns: table => new
                {
                    RoomTypeId = table.Column<int>(type: "integer", nullable: false),
                    AmenityId = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RoomTypeAmenities", x => new { x.RoomTypeId, x.AmenityId });
                    table.ForeignKey(
                        name: "FK_RoomTypeAmenities_Amenities_AmenityId",
                        column: x => x.AmenityId,
                        principalTable: "Amenities",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_RoomTypeAmenities_RoomTypes_RoomTypeId",
                        column: x => x.RoomTypeId,
                        principalTable: "RoomTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.Sql("""
                DO $$
                BEGIN
                    IF EXISTS (
                        SELECT 1 FROM "AmenityGroups" g
                        WHERE NOT EXISTS (SELECT 1 FROM "Amenities" a WHERE a."AmenityGroupId" = g."Id")
                    ) THEN
                        RAISE EXCEPTION 'Cannot revert while empty amenity groups exist.';
                    END IF;
                END $$;

                UPDATE "Amenities" AS a
                SET "Category" = g."Name"
                FROM "AmenityGroups" AS g
                WHERE a."AmenityGroupId" = g."Id";

                INSERT INTO "RoomTypeAmenities" ("RoomTypeId", "AmenityId")
                SELECT r."RoomTypeId", a."Id"
                FROM "RoomTypeAmenityGroups" AS r
                JOIN "Amenities" AS a ON a."AmenityGroupId" = r."AmenityGroupId";
                """);

            migrationBuilder.AlterColumn<string>(
                name: "Category",
                table: "Amenities",
                type: "character varying(120)",
                maxLength: 120,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(120)",
                oldMaxLength: 120,
                oldNullable: true);
            migrationBuilder.DropForeignKey(name: "FK_Amenities_AmenityGroups_AmenityGroupId", table: "Amenities");
            migrationBuilder.DropTable(name: "RoomTypeAmenityGroups");
            migrationBuilder.DropTable(name: "AmenityGroups");
            migrationBuilder.DropIndex(name: "IX_Amenities_AmenityGroupId", table: "Amenities");
            migrationBuilder.DropColumn(name: "AmenityGroupId", table: "Amenities");

            migrationBuilder.CreateIndex(
                name: "IX_RoomTypeAmenities_AmenityId",
                table: "RoomTypeAmenities",
                column: "AmenityId");
        }
    }
}
