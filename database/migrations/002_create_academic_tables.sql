-- ==============================================================================
-- Migration: 002_create_academic_tables.sql
-- Description: Structure pédagogique (départements, filières, groupes, modules, profils étudiant/enseignant, créneaux et séances)
-- ==============================================================================

-- 1. Table Departement
CREATE TABLE IF NOT EXISTS departement (
    id_departement CHAR(36) NOT NULL,
    nom VARCHAR(200) NOT NULL,
    code VARCHAR(20) NOT NULL,
    id_responsable CHAR(36) NULL,
    description TEXT NULL,
    CONSTRAINT pk_departement PRIMARY KEY (id_departement),
    CONSTRAINT uq_departement_nom UNIQUE (nom),
    CONSTRAINT uq_departement_code UNIQUE (code),
    CONSTRAINT fk_departement_responsable FOREIGN KEY (id_responsable) REFERENCES utilisateur (id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Table Filiere
CREATE TABLE IF NOT EXISTS filiere (
    id_filiere CHAR(36) NOT NULL,
    nom VARCHAR(200) NOT NULL,
    code VARCHAR(20) NOT NULL,
    id_departement CHAR(36) NOT NULL,
    CONSTRAINT pk_filiere PRIMARY KEY (id_filiere),
    CONSTRAINT uq_filiere_code UNIQUE (code),
    CONSTRAINT fk_filiere_departement FOREIGN KEY (id_departement) REFERENCES departement (id_departement) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Table Groupe
CREATE TABLE IF NOT EXISTS groupe (
    id_groupe CHAR(36) NOT NULL,
    nom VARCHAR(100) NOT NULL,
    code VARCHAR(30) NOT NULL,
    id_filiere CHAR(36) NOT NULL,
    niveau_etude VARCHAR(50) NOT NULL,
    annee_universitaire VARCHAR(10) NOT NULL,
    effectif INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_groupe PRIMARY KEY (id_groupe),
    CONSTRAINT uq_groupe_code UNIQUE (code),
    CONSTRAINT fk_groupe_filiere FOREIGN KEY (id_filiere) REFERENCES filiere (id_filiere) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Table Profil Etudiant
CREATE TABLE IF NOT EXISTS etudiant (
    id_etudiant CHAR(36) NOT NULL,
    id_utilisateur CHAR(36) NOT NULL,
    numero_etudiant VARCHAR(50) NOT NULL,
    id_groupe CHAR(36) NOT NULL,
    niveau_etude VARCHAR(50) NOT NULL,
    annee_inscription YEAR NOT NULL,
    CONSTRAINT pk_etudiant PRIMARY KEY (id_etudiant),
    CONSTRAINT uq_etudiant_utilisateur UNIQUE (id_utilisateur),
    CONSTRAINT uq_etudiant_numero UNIQUE (numero_etudiant),
    CONSTRAINT fk_etudiant_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_etudiant_groupe FOREIGN KEY (id_groupe) REFERENCES groupe (id_groupe) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Table Profil Enseignant
CREATE TABLE IF NOT EXISTS enseignant (
    id_enseignant CHAR(36) NOT NULL,
    id_utilisateur CHAR(36) NOT NULL,
    matricule VARCHAR(50) NOT NULL,
    id_departement CHAR(36) NOT NULL,
    grade VARCHAR(100) NULL,
    specialite VARCHAR(200) NULL,
    CONSTRAINT pk_enseignant PRIMARY KEY (id_enseignant),
    CONSTRAINT uq_enseignant_utilisateur UNIQUE (id_utilisateur),
    CONSTRAINT uq_enseignant_matricule UNIQUE (matricule),
    CONSTRAINT fk_enseignant_utilisateur FOREIGN KEY (id_utilisateur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_enseignant_departement FOREIGN KEY (id_departement) REFERENCES departement (id_departement) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Table Module (Unité d'enseignement)
CREATE TABLE IF NOT EXISTS module (
    id_module CHAR(36) NOT NULL,
    intitule VARCHAR(300) NOT NULL,
    code VARCHAR(30) NOT NULL,
    volume_horaire INT NOT NULL,
    id_departement CHAR(36) NOT NULL,
    semestre VARCHAR(20) NOT NULL,
    CONSTRAINT pk_module PRIMARY KEY (id_module),
    CONSTRAINT uq_module_code UNIQUE (code),
    CONSTRAINT fk_module_departement FOREIGN KEY (id_departement) REFERENCES departement (id_departement) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Table CreneauEmploiDuTemps (Planning récurrent hebdomadaire)
CREATE TABLE IF NOT EXISTS creneau_emploi_du_temps (
    id_creneau CHAR(36) NOT NULL,
    id_module CHAR(36) NOT NULL,
    id_groupe CHAR(36) NOT NULL,
    id_enseignant CHAR(36) NOT NULL,
    jour_semaine ENUM('LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI') NOT NULL,
    heure_debut TIME NOT NULL,
    heure_fin TIME NOT NULL,
    salle VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'COURS',
    date_debut_validite DATE NOT NULL,
    date_fin_validite DATE NOT NULL,
    actif TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT pk_creneau PRIMARY KEY (id_creneau),
    CONSTRAINT fk_creneau_module FOREIGN KEY (id_module) REFERENCES module (id_module) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_creneau_groupe FOREIGN KEY (id_groupe) REFERENCES groupe (id_groupe) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_creneau_enseignant FOREIGN KEY (id_enseignant) REFERENCES enseignant (id_enseignant) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_creneau_horaire CHECK (heure_debut < heure_fin),
    CONSTRAINT chk_creneau_validite CHECK (date_debut_validite <= date_fin_validite)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Table Seance (Occurrences effectives datées)
CREATE TABLE IF NOT EXISTS seance (
    id_seance CHAR(36) NOT NULL,
    id_module CHAR(36) NOT NULL,
    id_groupe CHAR(36) NOT NULL,
    id_enseignant CHAR(36) NOT NULL,
    id_creneau CHAR(36) NULL,
    creneau_debut DATETIME NOT NULL,
    creneau_fin DATETIME NOT NULL,
    salle VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL DEFAULT 'COURS',
    est_realisee TINYINT(1) NOT NULL DEFAULT 0,
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_seance PRIMARY KEY (id_seance),
    CONSTRAINT fk_seance_module FOREIGN KEY (id_module) REFERENCES module (id_module) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_seance_groupe FOREIGN KEY (id_groupe) REFERENCES groupe (id_groupe) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_seance_enseignant FOREIGN KEY (id_enseignant) REFERENCES enseignant (id_enseignant) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_seance_creneau FOREIGN KEY (id_creneau) REFERENCES creneau_emploi_du_temps (id_creneau) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_seance_horaire CHECK (creneau_debut < creneau_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Index pour optimiser la recherche d'emploi du temps et statistiques
CREATE INDEX idx_seance_date ON seance (creneau_debut, creneau_fin);
CREATE INDEX idx_seance_module_groupe ON seance (id_module, id_groupe);
CREATE INDEX idx_seance_enseignant ON seance (id_enseignant, creneau_debut);

-- Enregistrement de la migration
INSERT INTO schema_migrations (version, description) 
VALUES ('002_create_academic_tables', 'Création de l organisation pédagogique, créneaux et séances')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
