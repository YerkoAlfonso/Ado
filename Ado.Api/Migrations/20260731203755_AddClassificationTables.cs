using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddClassificationTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "ClassificationTableId",
                table: "Tests",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ClassificationTables",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "text", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClassificationTables", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "ClassificationRanges",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    ClassificationTableId = table.Column<Guid>(type: "uuid", nullable: false),
                    Label = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    MinScore = table.Column<int>(type: "integer", nullable: false),
                    MaxScore = table.Column<int>(type: "integer", nullable: true),
                    Order = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ClassificationRanges", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ClassificationRanges_ClassificationTables_ClassificationTab~",
                        column: x => x.ClassificationTableId,
                        principalTable: "ClassificationTables",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tests_ClassificationTableId",
                table: "Tests",
                column: "ClassificationTableId");

            migrationBuilder.CreateIndex(
                name: "IX_ClassificationRanges_ClassificationTableId",
                table: "ClassificationRanges",
                column: "ClassificationTableId");

            migrationBuilder.AddForeignKey(
                name: "FK_Tests_ClassificationTables_ClassificationTableId",
                table: "Tests",
                column: "ClassificationTableId",
                principalTable: "ClassificationTables",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Tests_ClassificationTables_ClassificationTableId",
                table: "Tests");

            migrationBuilder.DropTable(
                name: "ClassificationRanges");

            migrationBuilder.DropTable(
                name: "ClassificationTables");

            migrationBuilder.DropIndex(
                name: "IX_Tests_ClassificationTableId",
                table: "Tests");

            migrationBuilder.DropColumn(
                name: "ClassificationTableId",
                table: "Tests");
        }
    }
}
