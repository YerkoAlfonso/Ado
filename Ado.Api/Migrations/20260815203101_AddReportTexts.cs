using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddReportTexts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CodeNotation",
                table: "Tests",
                type: "character varying(5)",
                maxLength: 5,
                nullable: true);

            migrationBuilder.Sql("""
                UPDATE "Tests" SET "CodeNotation" = '_' WHERE "Name" = 'Módulo T';
                UPDATE "Tests" SET "CodeNotation" = '-' WHERE "Name" LIKE 'MODULO 1%';
                UPDATE "Tests" SET "CodeNotation" = '.' WHERE "Name" LIKE 'MODULO 2%';
                UPDATE "Tests" SET "CodeNotation" = '' WHERE "Name" LIKE 'MODULO 3%';
                UPDATE "Tests" SET "CodeNotation" = '*' WHERE "Name" LIKE 'MODULO 4%';
                """);

            migrationBuilder.CreateTable(
                name: "ReportTexts",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    Value = table.Column<int>(type: "integer", nullable: false),
                    Text = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ReportTexts", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ReportTexts_Code_Value",
                table: "ReportTexts",
                columns: new[] { "Code", "Value" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ReportTexts");

            migrationBuilder.DropColumn(
                name: "CodeNotation",
                table: "Tests");
        }
    }
}
