-- ==============================================================================
-- Migration: 003_create_attendance_tables.sql
-- Description: Module A - Assiduité des étudiants et enseignants, justificatifs
-- ==============================================================================

-- 1. Table Absence (Assiduité étudiante par séance)
CREATE TABLE IF NOT EXISTS absence (
    id_absence CHAR(36) NOT NULL,
    id_etudiant CHAR(36) NOT NULL,
    id_seance CHAR(36) NOT NULL,
    statut ENUM('PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE') NOT NULL,
    date_enregistrement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_saisisseur CHAR(36) NOT NULL,
    CONSTRAINT pk_absence PRIMARY KEY (id_absence),
    CONSTRAINT uq_absence_etudiant_seance UNIQUE (id_etudiant, id_seance),
    CONSTRAINT fk_absence_etudiant FOREIGN KEY (id_etudiant) REFERENCES etudiant (id_etudiant) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_absence_seance FOREIGN KEY (id_seance) REFERENCES seance (id_seance) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_absence_saisisseur FOREIGN KEY (id_saisisseur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_absence_statut ON absence(statut);
CREATE INDEX idx_absence_etudiant_statut ON absence(id_etudiant, statut);

-- 2. Table PresenceEnseignant (Assiduité des enseignants)
CREATE TABLE IF NOT EXISTS presence_enseignant (
    id_presence_enseignant CHAR(36) NOT NULL,
    id_enseignant CHAR(36) NOT NULL,
    id_seance CHAR(36) NOT NULL,
    statut ENUM('PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE') NOT NULL DEFAULT 'PRESENT',
    heure_arrivee DATETIME NULL,
    remarque TEXT NULL,
    id_saisisseur CHAR(36) NOT NULL,
    CONSTRAINT pk_presence_enseignant PRIMARY KEY (id_presence_enseignant),
    CONSTRAINT uq_presence_enseignant_seance UNIQUE (id_enseignant, id_seance),
    CONSTRAINT fk_presence_enseignant_ens FOREIGN KEY (id_enseignant) REFERENCES enseignant (id_enseignant) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_presence_enseignant_seance FOREIGN KEY (id_seance) REFERENCES seance (id_seance) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_presence_enseignant_saisisseur FOREIGN KEY (id_saisisseur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Table Justificatif (Documents déposés par l'étudiant pour régulariser une absence)
CREATE TABLE IF NOT EXISTS justificatif (
    id_justificatif CHAR(36) NOT NULL,
    id_absence CHAR(36) NOT NULL,
    reference_fichier VARCHAR(500) NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    type_mime VARCHAR(100) NOT NULL,
    taille_fichier INT NOT NULL,
    statut ENUM('EN_ATTENTE', 'VALIDE', 'REFUSE') NOT NULL DEFAULT 'EN_ATTENTE',
    date_depot DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_validateur CHAR(36) NULL,
    date_validation DATETIME NULL,
    commentaire_validation TEXT NULL,
    CONSTRAINT pk_justificatif PRIMARY KEY (id_justificatif),
    CONSTRAINT fk_justificatif_absence FOREIGN KEY (id_absence) REFERENCES absence (id_absence) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_justificatif_validateur FOREIGN KEY (id_validateur) REFERENCES utilisateur (id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_justificatif_refus CHECK (
        (statut = 'REFUSE' AND commentaire_validation IS NOT NULL) OR 
        (statut != 'REFUSE')
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_justificatif_statut ON justificatif(statut);

-- Enregistrement de la migration
INSERT INTO schema_migrations (version, description) 
VALUES ('003_create_attendance_tables', 'Création des tables absences, présences enseignants et justificatifs')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
