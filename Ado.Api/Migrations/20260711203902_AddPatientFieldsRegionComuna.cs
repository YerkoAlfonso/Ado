using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Ado.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddPatientFieldsRegionComuna : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Email",
                table: "Patients",
                newName: "Email2");

            migrationBuilder.AddColumn<string>(
                name: "ApoderadoEmail",
                table: "Patients",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApoderadoNombre",
                table: "Patients",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApoderadoParentesco",
                table: "Patients",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApoderadoRut",
                table: "Patients",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "ApoderadoTelefono",
                table: "Patients",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ComunaId",
                table: "Patients",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Email1",
                table: "Patients",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "RegionId",
                table: "Patients",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "RequiereApoderado",
                table: "Patients",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Sexo",
                table: "Patients",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Regions",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Regions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Comunas",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    RegionId = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Comunas", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Comunas_Regions_RegionId",
                        column: x => x.RegionId,
                        principalTable: "Regions",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Patients_ComunaId",
                table: "Patients",
                column: "ComunaId");

            migrationBuilder.CreateIndex(
                name: "IX_Patients_RegionId",
                table: "Patients",
                column: "RegionId");

            migrationBuilder.CreateIndex(
                name: "IX_Comunas_RegionId",
                table: "Comunas",
                column: "RegionId");

            migrationBuilder.AddForeignKey(
                name: "FK_Patients_Comunas_ComunaId",
                table: "Patients",
                column: "ComunaId",
                principalTable: "Comunas",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_Patients_Regions_RegionId",
                table: "Patients",
                column: "RegionId",
                principalTable: "Regions",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Patients_Comunas_ComunaId",
                table: "Patients");

            migrationBuilder.DropForeignKey(
                name: "FK_Patients_Regions_RegionId",
                table: "Patients");

            migrationBuilder.DropTable(
                name: "Comunas");

            migrationBuilder.DropTable(
                name: "Regions");

            migrationBuilder.DropIndex(
                name: "IX_Patients_ComunaId",
                table: "Patients");

            migrationBuilder.DropIndex(
                name: "IX_Patients_RegionId",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "ApoderadoEmail",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "ApoderadoNombre",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "ApoderadoParentesco",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "ApoderadoRut",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "ApoderadoTelefono",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "ComunaId",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "Email1",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "RegionId",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "RequiereApoderado",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "Sexo",
                table: "Patients");

            migrationBuilder.RenameColumn(
                name: "Email2",
                table: "Patients",
                newName: "Email");
        }
    }
}
