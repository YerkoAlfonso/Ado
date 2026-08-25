param(
    [switch]$AutoStartApi,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
$conn = "host=localhost dbname=AdoDb user=postgres password=admin"
$apiProject = "$PSScriptRoot\Ado.Api"
$apiPort = "5045"

if (-not (Test-Path $psql)) {
    Write-Error "No se encuentra psql.exe en $psql"
    exit 1
}

Write-Host "=== Reset de Preguntas y Pruebas (ADOS-2) ===" -ForegroundColor Cyan
Write-Host "Base de datos: AdoDb (PostgreSQL local)" -ForegroundColor Cyan
Write-Host "Se mantendran: Usuarios, Pacientes, Regiones, Comunas, Anamnesis" -ForegroundColor Green
Write-Host "Se eliminaran: Tests, Modulos, Preguntas, Opciones, Resultados, Respuestas, Firmas" -ForegroundColor Yellow
Write-Host ""

if (-not $Force) {
    $confirm = Read-Host "Confirmas la limpieza? (s/n)"
    if ($confirm -ne "s") {
        Write-Host "Cancelado." -ForegroundColor Red
        exit 0
    }
}

Write-Host "`n[1/3] Limpiando datos de pruebas..." -ForegroundColor Magenta

$sqlFile = [System.IO.Path]::GetTempFileName() + ".sql"
@"
-- Desactivar FK checks
SET session_replication_role = replica;

DELETE FROM "Firmas";
DELETE FROM "Answers";
DELETE FROM "TestResults";
DELETE FROM "ModuleQuestions";
DELETE FROM "QuestionOptions";
DELETE FROM "Questions";
DELETE FROM "Modules";
DELETE FROM "Tests";

-- Reactivar FK checks
SET session_replication_role = default;
"@ | Set-Content -Path $sqlFile -Encoding ASCII

$env:PGPASSWORD = "admin"
try {
    & $psql -h localhost -U postgres -d AdoDb -f $sqlFile
    if ($LASTEXITCODE -ne 0) { throw "Error en psql (codigo: $LASTEXITCODE)" }
    Write-Host "  Datos eliminados correctamente." -ForegroundColor Green
}
catch {
    Write-Error "Error al ejecutar la limpieza: $_"
    exit 1
}
finally {
    Remove-Item $sqlFile -ErrorAction SilentlyContinue
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
}

Write-Host "`n[2/3] Deteniendo API si esta corriendo..." -ForegroundColor Magenta
$apiProcess = Get-Process -Name "dotnet" -ErrorAction SilentlyContinue
if ($apiProcess) {
    Write-Host "  Deteniendo proceso dotnet..." -ForegroundColor Gray
    $apiProcess | Stop-Process -Force
    Start-Sleep -Seconds 2
    Write-Host "  API detenida." -ForegroundColor Green
}
else {
    Write-Host "  API no estaba corriendo." -ForegroundColor Gray
}

Write-Host "`n[3/3] Re-insertando datos maestros..." -ForegroundColor Magenta
Write-Host "  La API .NET re-ejecutara SeedData al iniciar." -ForegroundColor Cyan

if ($AutoStartApi) {
    Write-Host "  Iniciando API .NET..." -ForegroundColor Gray
    try {
        $job = Start-Job -ScriptBlock {
            param($path, $port)
            Set-Location $path
            dotnet run --urls "http://localhost:$port"
        } -ArgumentList $apiProject, $apiPort

        Start-Sleep -Seconds 10
        if ($job.State -eq 'Running') {
            Write-Host "  API iniciada en http://localhost:$apiPort" -ForegroundColor Green
            Write-Host "  Para ver logs: Receive-Job -Job (Get-Job -Name '$($job.Name)')" -ForegroundColor Gray
        }
        else {
            Write-Warning "  La API parece no haber iniciado correctamente."
            Receive-Job -Job $job -ErrorAction SilentlyContinue
        }
    }
    catch {
        Write-Warning "  No se pudo iniciar la API automaticamente."
        Write-Host "  Iniciala manualmente: cd $apiProject && dotnet run" -ForegroundColor Yellow
    }
}
else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "Limpieza completada!" -ForegroundColor Green
    Write-Host "Reinicia la API .NET para re-sembrar datos:" -ForegroundColor Yellow
    Write-Host "  cd $apiProject" -ForegroundColor White
    Write-Host "  dotnet run" -ForegroundColor White
    Write-Host "========================================" -ForegroundColor Cyan
}