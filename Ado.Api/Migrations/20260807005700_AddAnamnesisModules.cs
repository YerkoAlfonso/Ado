using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddAnamnesisModules : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Required",
                table: "AnamnesisTemplateQuestions");

            migrationBuilder.AddColumn<Guid>(
                name: "ModuleId",
                table: "AnamnesisTemplateQuestions",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "AnamnesisModules",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AnamnesisTemplateId = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "text", nullable: true),
                    Order = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AnamnesisModules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_AnamnesisModules_AnamnesisTemplates_AnamnesisTemplateId",
                        column: x => x.AnamnesisTemplateId,
                        principalTable: "AnamnesisTemplates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AnamnesisTemplateQuestions_ModuleId",
                table: "AnamnesisTemplateQuestions",
                column: "ModuleId");

            migrationBuilder.CreateIndex(
                name: "IX_AnamnesisModules_AnamnesisTemplateId_Order",
                table: "AnamnesisModules",
                columns: new[] { "AnamnesisTemplateId", "Order" });

            migrationBuilder.AddForeignKey(
                name: "FK_AnamnesisTemplateQuestions_AnamnesisModules_ModuleId",
                table: "AnamnesisTemplateQuestions",
                column: "ModuleId",
                principalTable: "AnamnesisModules",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_AnamnesisTemplateQuestions_AnamnesisModules_ModuleId",
                table: "AnamnesisTemplateQuestions");

            migrationBuilder.DropTable(
                name: "AnamnesisModules");

            migrationBuilder.DropIndex(
                name: "IX_AnamnesisTemplateQuestions_ModuleId",
                table: "AnamnesisTemplateQuestions");

            migrationBuilder.DropColumn(
                name: "ModuleId",
                table: "AnamnesisTemplateQuestions");

            migrationBuilder.AddColumn<bool>(
                name: "Required",
                table: "AnamnesisTemplateQuestions",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }
    }
}
