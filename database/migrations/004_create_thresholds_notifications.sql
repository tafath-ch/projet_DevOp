-- ==============================================================================
-- Migration: 004_create_thresholds_notifications.sql
-- Description: Paramétrage des seuils d'absence normalisés, détection d'alertes et notifications
-- ==============================================================================

-- 1. Table SeuilAbsence (Règles paramétrables de calcul d'absences)
CREATE TABLE IF NOT EXISTS seuil_absence (
    id_seuil CHAR(36) NOT NULL,
    type_absence ENUM('ABSENCE', 'RETARD', 'ABSENCE_JUSTIFIEE') NOT NULL,
    niveau_application ENUM('GLOBAL', 'DEPARTEMENT', 'GROUPE', 'MODULE') NOT NULL,
    id_departement CHAR(36) NULL,
    id_groupe CHAR(36) NULL,
    id_module CHAR(36) NULL,
    periode_calcul ENUM('SEMESTRE', 'ANNEE', 'MENSUEL') NOT NULL DEFAULT 'SEMESTRE',
    inclure_justifiees TINYINT(1) NOT NULL DEFAULT 0,
    seuil_nombre INT NOT NULL DEFAULT 0,
    seuil_pourcentage DECIMAL(5,2) NULL,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_createur CHAR(36) NOT NULL,
    CONSTRAINT pk_seuil_absence PRIMARY KEY (id_seuil),
    CONSTRAINT fk_seuil_departement FOREIGN KEY (id_departement) REFERENCES departement (id_departement) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_seuil_groupe FOREIGN KEY (id_groupe) REFERENCES groupe (id_groupe) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_seuil_module FOREIGN KEY (id_module) REFERENCES module (id_module) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_seuil_createur FOREIGN KEY (id_createur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT uq_seuil_regle UNIQUE (type_absence, niveau_application, id_departement, id_groupe, id_module, periode_calcul),
    CONSTRAINT chk_seuil_coherence CHECK (
        (niveau_application = 'GLOBAL' AND id_departement IS NULL AND id_groupe IS NULL AND id_module IS NULL) OR
        (niveau_application = 'DEPARTEMENT' AND id_departement IS NOT NULL AND id_groupe IS NULL AND id_module IS NULL) OR
        (niveau_application = 'GROUPE' AND id_departement IS NULL AND id_groupe IS NOT NULL AND id_module IS NULL) OR
        (niveau_application = 'MODULE' AND id_departement IS NULL AND id_groupe IS NULL AND id_module IS NOT NULL)
    ),
    CONSTRAINT chk_seuil_valeurs CHECK (
        seuil_nombre >= 0 AND (seuil_pourcentage IS NULL OR (seuil_pourcentage >= 0.00 AND seuil_pourcentage <= 100.00))
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table Alerte (Dépassements constatés automatiquement par le système)
CREATE TABLE IF NOT EXISTS alerte (
    id_alerte CHAR(36) NOT NULL,
    id_etudiant CHAR(36) NOT NULL,
    id_seuil CHAR(36) NOT NULL,
    valeur_constatee DECIMAL(5,2) NOT NULL,
    date_generation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    traitee TINYINT(1) NOT NULL DEFAULT 0,
    date_traitement DATETIME NULL,
    CONSTRAINT pk_alerte PRIMARY KEY (id_alerte),
    CONSTRAINT fk_alerte_etudiant FOREIGN KEY (id_etudiant) REFERENCES etudiant (id_etudiant) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_alerte_seuil FOREIGN KEY (id_seuil) REFERENCES seuil_absence (id_seuil) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_alerte_traitee ON alerte(traitee, id_etudiant);

-- 3. Table Notification (Canal de communication et dispatching des messages)
CREATE TABLE IF NOT EXISTS notification (
    id_notification CHAR(36) NOT NULL,
    id_destinataire CHAR(36) NOT NULL,
    id_alerte CHAR(36) NULL,
    id_convocation CHAR(36) NULL,
    id_decision CHAR(36) NULL,
    sujet VARCHAR(500) NOT NULL,
    corps TEXT NOT NULL,
    type ENUM('EMAIL', 'SMS', 'IN_APP') NOT NULL DEFAULT 'IN_APP',
    statut ENUM('EN_ATTENTE', 'ENVOYEE', 'ECHEC') NOT NULL DEFAULT 'EN_ATTENTE',
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_envoi DATETIME NULL,
    tentatives INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_notification PRIMARY KEY (id_notification),
    CONSTRAINT fk_notification_destinataire FOREIGN KEY (id_destinataire) REFERENCES utilisateur (id_utilisateur) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_notification_alerte FOREIGN KEY (id_alerte) REFERENCES alerte (id_alerte) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_notification_statut ON notification(statut);

-- Enregistrement de la migration
INSERT INTO schema_migrations (version, description) 
VALUES ('004_create_thresholds_notifications', 'Création des seuils paramétrables, alertes et table centrale de notifications')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
