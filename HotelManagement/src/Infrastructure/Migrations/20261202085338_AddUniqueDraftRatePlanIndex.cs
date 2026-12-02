using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HotelManagement.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueDraftRatePlanIndex : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameIndex(
                name: "IX_AnnualRatePlans_Year",
                table: "AnnualRatePlans",
                newName: "IX_AnnualRatePlans_Year_Published");

            migrationBuilder.CreateIndex(
                name: "IX_AnnualRatePlans_Year_Draft",
                table: "AnnualRatePlans",
                column: "Year",
                unique: true,
                filter: "\"Status\" = 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_AnnualRatePlans_Year_Draft",
                table: "AnnualRatePlans");

            migrationBuilder.RenameIndex(
                name: "IX_AnnualRatePlans_Year_Published",
                table: "AnnualRatePlans",
                newName: "IX_AnnualRatePlans_Year");
        }
    }
}
