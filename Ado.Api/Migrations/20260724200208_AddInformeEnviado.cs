using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddInformeEnviado : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "InformeEnviado",
                table: "TestResults",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "InformeEnviado",
                table: "TestResults");
        }
    }
}
