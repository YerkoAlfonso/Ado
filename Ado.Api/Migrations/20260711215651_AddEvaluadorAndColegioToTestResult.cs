using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddEvaluadorAndColegioToTestResult : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Colegio",
                table: "TestResults",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "EvaluatorId",
                table: "TestResults",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_TestResults_EvaluatorId",
                table: "TestResults",
                column: "EvaluatorId");

            migrationBuilder.AddForeignKey(
                name: "FK_TestResults_Users_EvaluatorId",
                table: "TestResults",
                column: "EvaluatorId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TestResults_Users_EvaluatorId",
                table: "TestResults");

            migrationBuilder.DropIndex(
                name: "IX_TestResults_EvaluatorId",
                table: "TestResults");

            migrationBuilder.DropColumn(
                name: "Colegio",
                table: "TestResults");

            migrationBuilder.DropColumn(
                name: "EvaluatorId",
                table: "TestResults");
        }
    }
}
