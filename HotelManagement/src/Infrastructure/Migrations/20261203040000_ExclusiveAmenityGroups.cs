using HotelManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelManagement.Infrastructure.Migrations;

[DbContext(typeof(ApplicationDbContext))]
[Migration("20261203040000_ExclusiveAmenityGroups")]
public sealed class ExclusiveAmenityGroups : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropIndex(name: "IX_AmenityGroups_Name", table: "AmenityGroups");
        migrationBuilder.Sql("""DROP INDEX "IX_AmenityGroups_Name_CaseInsensitive";""");

        migrationBuilder.Sql("""
            DO $$
            DECLARE
                link record;
                new_group_id integer;
            BEGIN
                FOR link IN
                    SELECT "RoomTypeId", "AmenityGroupId"
                    FROM (
                        SELECT "RoomTypeId", "AmenityGroupId",
                            ROW_NUMBER() OVER (PARTITION BY "AmenityGroupId" ORDER BY "RoomTypeId") AS position
                        FROM "RoomTypeAmenityGroups"
                    ) AS ranked
                    WHERE position > 1
                LOOP
                    INSERT INTO "AmenityGroups" ("Name", "IconName")
                    SELECT "Name", "IconName" FROM "AmenityGroups" WHERE "Id" = link."AmenityGroupId"
                    RETURNING "Id" INTO new_group_id;

                    INSERT INTO "Amenities" ("AmenityGroupId", "Name", "IconName")
                    SELECT new_group_id, "Name", "IconName"
                    FROM "Amenities" WHERE "AmenityGroupId" = link."AmenityGroupId";

                    UPDATE "RoomTypeAmenityGroups"
                    SET "AmenityGroupId" = new_group_id
                    WHERE "RoomTypeId" = link."RoomTypeId" AND "AmenityGroupId" = link."AmenityGroupId";
                END LOOP;
            END $$;
            """);

        migrationBuilder.DropIndex(name: "IX_RoomTypeAmenityGroups_AmenityGroupId", table: "RoomTypeAmenityGroups");
        migrationBuilder.CreateIndex(name: "IX_RoomTypeAmenityGroups_AmenityGroupId",
            table: "RoomTypeAmenityGroups", column: "AmenityGroupId", unique: true);
        migrationBuilder.CreateIndex(name: "IX_AmenityGroups_Name", table: "AmenityGroups", column: "Name");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
            DO $$
            BEGIN
                IF EXISTS (
                    SELECT 1 FROM "AmenityGroups" GROUP BY LOWER("Name") HAVING COUNT(*) > 1
                ) THEN
                    RAISE EXCEPTION 'Cannot revert while amenity groups have duplicate names.';
                END IF;
            END $$;
            """);
        migrationBuilder.DropIndex(name: "IX_RoomTypeAmenityGroups_AmenityGroupId", table: "RoomTypeAmenityGroups");
        migrationBuilder.CreateIndex(name: "IX_RoomTypeAmenityGroups_AmenityGroupId",
            table: "RoomTypeAmenityGroups", column: "AmenityGroupId");
        migrationBuilder.DropIndex(name: "IX_AmenityGroups_Name", table: "AmenityGroups");
        migrationBuilder.CreateIndex(name: "IX_AmenityGroups_Name", table: "AmenityGroups", column: "Name", unique: true);
        migrationBuilder.Sql("""CREATE UNIQUE INDEX "IX_AmenityGroups_Name_CaseInsensitive" ON "AmenityGroups" (LOWER("Name"));""");
    }
}
