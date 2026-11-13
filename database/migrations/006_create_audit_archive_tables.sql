-- ==============================================================================
-- Migration: 006_create_audit_archive_tables.sql
-- Description: Archivage sécurisé à valeur probante des dossiers clos et journalisation d'audit RGPD
-- ==============================================================================

-- 1. Table Archive (Dossiers clos archivés de manière sécurisée avec empreinte cryptographique)
CREATE TABLE IF NOT EXISTS archive (
    id_archive CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    date_archivage DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_archive_par CHAR(36) NOT NULL,
    motif_archivage VARCHAR(255) NOT NULL,
    checksum VARCHAR(128) NOT NULL,
    duree_conservation_ans INT NOT NULL DEFAULT 10,
    metadonnees JSON NULL,
    CONSTRAINT pk_archive PRIMARY KEY (id_archive),
    CONSTRAINT uq_archive_dossier UNIQUE (id_dossier),
    CONSTRAINT fk_archive_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_archive_archiviste FOREIGN KEY (id_archive_par) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table AuditLog (Journal d'audit non modifiable pour traçabilité de toutes les actions sensibles)
CREATE TABLE IF NOT EXISTS audit_log (
    id_audit_log CHAR(36) NOT NULL,
    id_acteur CHAR(36) NULL,
    action VARCHAR(100) NOT NULL,
    entite_ciblee VARCHAR(100) NOT NULL,
    id_entite_ciblee CHAR(36) NOT NULL,
    anciennes_valeurs JSON NULL,
    nouvelles_valeurs JSON NULL,
    adresse_ip VARCHAR(45) NULL,
    user_agent VARCHAR(500) NULL,
    date_action DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    succes TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT pk_audit_log PRIMARY KEY (id_audit_log),
    CONSTRAINT fk_audit_log_acteur FOREIGN KEY (id_acteur) REFERENCES utilisateur (id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_audit_date ON audit_log(date_action);
CREATE INDEX idx_audit_entite ON audit_log(entite_ciblee, id_entite_ciblee);

-- Enregistrement de la migration
INSERT INTO schema_migrations (version, description) 
VALUES ('006_create_audit_archive_tables', 'Création des tables d archivage légal et d audit technique')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
