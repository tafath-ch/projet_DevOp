<#
.SYNOPSIS
    Script DevOps d'automatisation des migrations SQL, seeds et tests pour MySQL 8.x.

.DESCRIPTION
    Ce script lit les configurations depuis l'environnement ou les paramètres,
    vérifie la connexion au serveur MySQL, initialise la table de versioning
    schema_migrations et applique dans l'ordre séquentiel les fichiers de migration.
    Il supporte également l'injection des seeds et l'exécution du banc de test unitaire.

.PARAMETER Action
    Action à exécuter : 'migrate' (défaut), 'seed', 'test', 'fresh', 'status'.

.PARAMETER DbHost
    Hôte MySQL (défaut: '127.0.0.1').

.PARAMETER DbPort
    Port MySQL (défaut: 3306).

.PARAMETER DbName
    Nom de la base de données (défaut: 'gestion_absences_discipline').

.PARAMETER DbUser
    Nom d'utilisateur MySQL (défaut: 'root').

.PARAMETER DbPassword
    Mot de passe utilisateur MySQL (vide par défaut).

.EXAMPLE
    .\database\migrate.ps1 -Action migrate
    .\database\migrate.ps1 -Action seed
    .\database\migrate.ps1 -Action test
    .\database\migrate.ps1 -Action fresh -DbPassword "secret"
#>

[CmdletBinding()]
param (
    [ValidateSet('migrate', 'seed', 'test', 'fresh', 'status')]
    [string]$Action = 'migrate',

    [string]$DbHost = $env:DB_HOST,
    [int]$DbPort = $(if ($env:DB_PORT) { [int]$env:DB_PORT } else { 3306 }),
    [string]$DbName = $(if ($env:DB_NAME) { $env:DB_NAME } else { 'gestion_absences_discipline' }),
    [string]$DbUser = $(if ($env:DB_USER) { $env:DB_USER } else { 'root' }),
    [string]$DbPassword = $env:DB_PASSWORD,
    [string]$MysqlPath = ''
)

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)

# 1. Détection de mysql.exe
if (-not $MysqlPath) {
    if (Get-Command mysql -ErrorAction SilentlyContinue) {
        $MysqlPath = 'mysql'
    } elseif (Test-Path "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe") {
        $MysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
    } elseif (Test-Path "C:\wamp64\bin\mysql\mysql8.3.0\bin\mysql.exe") {
        $MysqlPath = "C:\wamp64\bin\mysql\mysql8.3.0\bin\mysql.exe"
    } else {
        Write-Error "Erreur : L'exécutable mysql.exe est introuvable. Veuillez spécifier -MysqlPath ou l'ajouter au PATH."
        exit 1
    }
}

if (-not $DbHost) { $DbHost = '127.0.0.1' }

function Invoke-MySql([string]$Query, [string]$Database = '') {
    $cmdArgs = @("-h", $DbHost, "-P", $DbPort.ToString(), "-u", $DbUser, "--default-character-set=utf8mb4")
    if ($DbPassword) {
        $cmdArgs += "-p$DbPassword"
    }
    if ($Database) {
        $cmdArgs += $Database
    }
    $cmdArgs += @("-e", $Query)
    
    $result = & $MysqlPath @cmdArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "MySQL Error: $result"
    }
    return $result
}

function Invoke-MySqlFile([string]$FilePath, [string]$Database) {
    $normPath = $FilePath.Replace('\', '/')
    $cmdArgs = @("-h", $DbHost, "-P", $DbPort.ToString(), "-u", $DbUser, "--default-character-set=utf8mb4", $Database, "-e", "source $normPath")
    if ($DbPassword) {
        $cmdArgs += "-p$DbPassword"
    }
    
    $result = & $MysqlPath @cmdArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Échec lors de l'exécution du fichier $FilePath : $result"
    }
    return $result
}

Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host " DevOps Migration Runner - Thème 5 : Absences & Conseil Discipline " -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "Action   : $Action" -ForegroundColor Yellow
Write-Host "Cible    : $DbUser@${DbHost}:${DbPort}/$DbName" -ForegroundColor Yellow
Write-Host "CLI      : $MysqlPath" -ForegroundColor Yellow
Write-Host "------------------------------------------------------------------"

# Création de la base si inexistante
try {
    Invoke-MySql "CREATE DATABASE IF NOT EXISTS $DbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" | Out-Null
    Write-Host "[OK] Base de données '$DbName' connectée et prête." -ForegroundColor Green
} catch {
    Write-Error "Impossible de joindre le serveur MySQL : $_"
    exit 1
}

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$migrationsDir = Join-Path $scriptDir "migrations"
$seedsDir = Join-Path $scriptDir "seeds"
$testsDir = Join-Path $scriptDir "tests"

if ($Action -eq 'fresh') {
    Write-Host "`n[!] Réinitialisation complète de la base de données..." -ForegroundColor Magenta
    Invoke-MySql "DROP DATABASE IF EXISTS $DbName; CREATE DATABASE $DbName CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" | Out-Null
    Write-Host "[OK] Base de données réinitialisée à blanc." -ForegroundColor Green
    $Action = 'migrate'
}

if ($Action -eq 'status') {
    Write-Host "`n--- État des migrations enregistrées ---" -ForegroundColor Cyan
    try {
        $applied = Invoke-MySql "SELECT version, applied_at FROM schema_migrations ORDER BY version;" $DbName
        $applied | Out-String | Write-Host
    } catch {
        Write-Host "Table schema_migrations inexistante (aucune migration appliquée)." -ForegroundColor DarkYellow
    }
    exit 0
}

if ($Action -eq 'migrate') {
    Write-Host "`n--- Exécution des migrations séquentielles ---" -ForegroundColor Cyan
    $files = Get-ChildItem "$migrationsDir\*.sql" | Sort-Object Name
    foreach ($file in $files) {
        Write-Host "--> Application de $($file.Name)..." -NoNewline
        try {
            Invoke-MySqlFile $file.FullName $DbName | Out-Null
            Write-Host " [SUCCÈS]" -ForegroundColor Green
        } catch {
            Write-Host " [ÉCHEC]" -ForegroundColor Red
            Write-Error $_
            exit 1
        }
    }
    Write-Host "`n[OK] Toutes les migrations ont été appliquées avec succès." -ForegroundColor Green
}

if ($Action -eq 'seed') {
    Write-Host "`n--- Injection des données de référence (Seeds) ---" -ForegroundColor Cyan
    $seedFile = Join-Path $seedsDir "001_reference_data.sql"
    if (Test-Path $seedFile) {
        Write-Host "--> Exécution de 001_reference_data.sql..." -NoNewline
        try {
            Invoke-MySqlFile $seedFile $DbName | Out-Null
            Write-Host " [SUCCÈS]" -ForegroundColor Green
            $summary = Invoke-MySql "SELECT 'Rôles' AS Type, COUNT(*) AS Total FROM role UNION ALL SELECT 'Permissions', COUNT(*) FROM permission UNION ALL SELECT 'Role-Permissions', COUNT(*) FROM role_permission;" $DbName
            $summary | Out-String | Write-Host
        } catch {
            Write-Host " [ÉCHEC]" -ForegroundColor Red
            Write-Error $_
            exit 1
        }
    } else {
        Write-Warning "Fichier seed introuvable : $seedFile"
    }
}

if ($Action -eq 'test') {
    Write-Host "`n--- Lancement de la suite de tests automatisés ---" -ForegroundColor Cyan
    $testFile = Join-Path $testsDir "database_tests.sql"
    if (Test-Path $testFile) {
        try {
            $output = Invoke-MySqlFile $testFile $DbName
            $output | Out-String | Write-Host
        } catch {
            Write-Error "Erreur lors de l'exécution des tests : $_"
            exit 1
        }
    } else {
        Write-Warning "Fichier test introuvable : $testFile"
    }
}

Write-Host "------------------------------------------------------------------"
Write-Host "Opération terminée avec succès." -ForegroundColor Green
Write-Host "==================================================================" -ForegroundColor Cyan
