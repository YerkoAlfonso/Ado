using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddClasificacionAndRecomendaciones : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Clasificacion",
                table: "TestResults",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RecomendacionPsicologo",
                table: "TestResults",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RecomendacionTO",
                table: "TestResults",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Clasificacion",
                table: "TestResults");

            migrationBuilder.DropColumn(
                name: "RecomendacionPsicologo",
                table: "TestResults");

            migrationBuilder.DropColumn(
                name: "RecomendacionTO",
                table: "TestResults");
        }
    }
}
