-- ==============================================================================
-- Migration: 000_create_schema_migrations.sql
-- Description: Table de suivi des migrations pour l'équipe (DevOps)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(255) PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    execution_time_ms INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO schema_migrations (version, description) 
VALUES ('000_create_schema_migrations', 'Initialisation de la table de suivi des migrations')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
