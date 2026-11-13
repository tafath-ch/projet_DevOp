# Guide d'Installation et d'Exploitation de la Base de Données
## Projet DevOps — Thème 5 : Gestion des absences et conseil de discipline

Ce guide est destiné aux 4 membres de l'équipe de développement. Il détaille la procédure standardisée pour monter la base de données locale sous **MySQL 8.x**, appliquer les migrations dans l'ordre, charger les données de référence et exécuter les tests de conformité.

---

## 1. Prérequis Système

* **SGBD** : MySQL Server 8.0+ (ou conteneur Docker `mysql:8.0`).
* **Moteur** : InnoDB obligatoire pour toutes les tables.
* **Encodage par défaut** : `utf8mb4` (collation `utf8mb4_unicode_ci`).
* **Client** : Client CLI `mysql`, MySQL Workbench, DBeaver ou script PowerShell/Bash.

---

## 2. Configuration Initiale de l'Environnement

1. À la racine du projet, copier le fichier de configuration exemple :
   ```bash
   cp .env.example .env
   ```
2. Éditer `.env` pour y renseigner vos identifiants MySQL locaux (ne jamais commiter ce fichier !) :
   ```ini
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=devops_theme5_db
   DB_USER=root
   DB_PASSWORD=votre_mot_de_passe_local
   ```

---

## 3. Création de la Base de Données Locale

Connectez-vous à votre serveur MySQL et créez la base avec les bons paramètres d'encodage :

```sql
CREATE DATABASE IF NOT EXISTS devops_theme5_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

---

## 4. Exécution des Migrations SQL (Méthode Recommandée)

Pour garantir la reproductibilité et le versionnement strict, appliquez les migrations dans l'ordre numérique :

### Option A — En ligne de commande (Bash / macOS / Linux / Git Bash) :
```bash
DB_NAME="devops_theme5_db"
DB_USER="root"

for f in database/migrations/*.sql; do
    echo "Application de la migration : $f"
    mysql -u $DB_USER -p $DB_NAME < "$f"
done

echo "Chargement des données de référence (Seeds)..."
mysql -u $DB_USER -p $DB_NAME < database/seeds/001_reference_data.sql
```

### Option B — En PowerShell (Windows) :
```powershell
$db = "devops_theme5_db"
$user = "root"

Get-ChildItem -Path "database/migrations/*.sql" | Sort-Object Name | ForEach-Object {
    Write-Host "Application de $($_.Name)..." -ForegroundColor Cyan
    Get-Content $_.FullName | mysql -u $user -p $db
}

Write-Host "Chargement des données de référence..." -ForegroundColor Green
Get-Content "database/seeds/001_reference_data.sql" | mysql -u $user -p $db
```

### Option C — Initialisation rapide depuis le schéma consolidé (Reconstruction à blanc) :
Si vous devez réinitialiser complètement votre base de test :
```bash
mysql -u root -p devops_theme5_db < database/schema.sql
mysql -u root -p devops_theme5_db < database/seeds/001_reference_data.sql
```

---

## 5. Vérification du Déploiement

Vérifiez que toutes les migrations sont bien tracées :
```sql
USE devops_theme5_db;

-- 1. Vérifier les versions de migrations enregistrées
SELECT * FROM schema_migrations ORDER BY applied_at ASC;

-- 2. Vérifier la présence des 33 tables créées
SELECT COUNT(*) AS total_tables FROM information_schema.tables 
WHERE table_schema = 'devops_theme5_db';
-- Doit retourner 33 tables.

-- 3. Vérifier le chargement des rôles et permissions
SELECT r.nom AS role, COUNT(rp.id_permission) AS nb_permissions
FROM role r
LEFT JOIN role_permission rp ON r.id_role = rp.id_role
GROUP BY r.nom;
```

---

## 6. Exécution de la Suite de Tests d'Intégrité SQL

Pour vérifier que les contraintes relationnelles (`UNIQUE`, `CHECK`, clés étrangères, anti-doublon d'alertes et de votes) fonctionnent fidèlement :

```bash
mysql -u root -p devops_theme5_db < database/tests/database_tests.sql
```

Le script s'exécute dans une transaction sécurisée puis effectue un `ROLLBACK` final. Toutes les assertions doivent afficher `SUCCES`.

---

## 7. Règle pour l'Équipe : Ajouter une Nouvelle Migration

1. **Ne jamais modifier** un fichier de migration déjà partagé et commité sur GitHub.
2. Créer un nouveau fichier incrémental dans `database/migrations/` avec le numéro suivant (ex : `007_nom_de_la_fonctionnalite.sql`).
3. Ajouter systématiquement l'instruction d'enregistrement à la fin du fichier :
   ```sql
   INSERT INTO schema_migrations (version, description) 
   VALUES ('007_nom_de_la_fonctionnalite', 'Description claire du changement');
   ```
4. Pousser la nouvelle migration sur votre branche de feature pour revue d'équipe.
