-- ==============================================================================
-- Migration: 001_create_users_roles_permissions.sql
-- Description: Gestion des comptes, RBAC (rôles & permissions) et profils métier
-- ==============================================================================

-- 1. Table Utilisateur (compte central)
CREATE TABLE IF NOT EXISTS utilisateur (
    id_utilisateur CHAR(36) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    mot_de_passe_hash VARCHAR(255) NOT NULL,
    telephone VARCHAR(20) NULL,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_mise_a_jour DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT pk_utilisateur PRIMARY KEY (id_utilisateur),
    CONSTRAINT uq_utilisateur_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table Role (Catalogue des 7 rôles réglementaires)
CREATE TABLE IF NOT EXISTS role (
    id_role CHAR(36) NOT NULL,
    nom ENUM(
        'ETUDIANT',
        'ENSEIGNANT',
        'ADMINISTRATION',
        'RESPONSABLE_DEPARTEMENT',
        'MEMBRE_CONSEIL',
        'PRESIDENT_CONSEIL',
        'ADMINISTRATEUR'
    ) NOT NULL,
    description VARCHAR(255) NULL,
    CONSTRAINT pk_role PRIMARY KEY (id_role),
    CONSTRAINT uq_role_nom UNIQUE (nom)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Table Permission (Droits fins du système)
CREATE TABLE IF NOT EXISTS permission (
    id_permission CHAR(36) NOT NULL,
    code VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    CONSTRAINT pk_permission PRIMARY KEY (id_permission),
    CONSTRAINT uq_permission_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Table RolePermission (Matrice RBAC)
CREATE TABLE IF NOT EXISTS role_permission (
    id_role_permission CHAR(36) NOT NULL,
    id_role CHAR(36) NOT NULL,
    id_permission CHAR(36) NOT NULL,
    CONSTRAINT pk_role_permission PRIMARY KEY (id_role_permission),
    CONSTRAINT uq_role_permission UNIQUE (id_role, id_permission),
    CONSTRAINT fk_role_permission_role FOREIGN KEY (id_role) REFERENCES role (id_role) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_role_permission_perm FOREIGN KEY (id_permission) REFERENCES permission (id_permission) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Table UtilisateurRole (Multi-rôles avec historique)
CREATE TABLE IF NOT EXISTS utilisateur_role (
    id_utilisateur_role CHAR(36) NOT NULL,
    id_utilisateur CHAR(36) NOT NULL,
    id_role CHAR(36) NOT NULL,
    date_attribution DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_revocation DATETIME NULL,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT pk_utilisateur_role PRIMARY KEY (id_utilisateur_role),
    CONSTRAINT fk_user_role_user FOREIGN KEY (id_utilisateur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_user_role_role FOREIGN KEY (id_role) REFERENCES role (id_role) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_user_role_active ON utilisateur_role(id_utilisateur, actif);

-- Enregistrement de la migration
INSERT INTO schema_migrations (version, description) 
VALUES ('001_create_users_roles_permissions', 'Création des tables utilisateurs, rôles, permissions et associations RBAC')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
