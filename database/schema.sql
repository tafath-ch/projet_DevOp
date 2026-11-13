-- ==============================================================================
-- SCHEMA CONSOLIDÉ COMPLET - PROJET DEVOPS THÈME 5
-- "Gestion des absences et conseil de discipline"
-- Compatible: MySQL 8.x | Moteur: InnoDB | Encodage: utf8mb4_unicode_ci
-- ==============================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 0. Table de suivi des migrations (DevOps versioning)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS schema_migrations;
CREATE TABLE schema_migrations (
    version VARCHAR(255) PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    execution_time_ms INT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 1. Utilisateurs, Rôles et Permissions (RBAC)
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS role_permission;
DROP TABLE IF EXISTS utilisateur_role;
DROP TABLE IF EXISTS permission;
DROP TABLE IF EXISTS role;
DROP TABLE IF EXISTS utilisateur;

CREATE TABLE utilisateur (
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

CREATE TABLE role (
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

CREATE TABLE permission (
    id_permission CHAR(36) NOT NULL,
    code VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    CONSTRAINT pk_permission PRIMARY KEY (id_permission),
    CONSTRAINT uq_permission_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE role_permission (
    id_role_permission CHAR(36) NOT NULL,
    id_role CHAR(36) NOT NULL,
    id_permission CHAR(36) NOT NULL,
    CONSTRAINT pk_role_permission PRIMARY KEY (id_role_permission),
    CONSTRAINT uq_role_permission UNIQUE (id_role, id_permission),
    CONSTRAINT fk_role_permission_role FOREIGN KEY (id_role) REFERENCES role (id_role) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_role_permission_perm FOREIGN KEY (id_permission) REFERENCES permission (id_permission) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE utilisateur_role (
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

-- ------------------------------------------------------------------------------
-- 2. Organisation Pédagogique
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS seance;
DROP TABLE IF EXISTS creneau_emploi_du_temps;
DROP TABLE IF EXISTS module;
DROP TABLE IF EXISTS enseignant;
DROP TABLE IF EXISTS etudiant;
DROP TABLE IF EXISTS groupe;
DROP TABLE IF EXISTS filiere;
DROP TABLE IF EXISTS departement;

CREATE TABLE departement (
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

CREATE TABLE filiere (
    id_filiere CHAR(36) NOT NULL,
    nom VARCHAR(200) NOT NULL,
    code VARCHAR(20) NOT NULL,
    id_departement CHAR(36) NOT NULL,
    CONSTRAINT pk_filiere PRIMARY KEY (id_filiere),
    CONSTRAINT uq_filiere_code UNIQUE (code),
    CONSTRAINT fk_filiere_departement FOREIGN KEY (id_departement) REFERENCES departement (id_departement) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE groupe (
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

CREATE TABLE etudiant (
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

CREATE TABLE enseignant (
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

CREATE TABLE module (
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

CREATE TABLE creneau_emploi_du_temps (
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

CREATE TABLE seance (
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

CREATE INDEX idx_seance_date ON seance (creneau_debut, creneau_fin);
CREATE INDEX idx_seance_module_groupe ON seance (id_module, id_groupe);

-- ------------------------------------------------------------------------------
-- 3. Module A : Absences et Présences
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS justificatif;
DROP TABLE IF EXISTS presence_enseignant;
DROP TABLE IF EXISTS absence;

CREATE TABLE absence (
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

CREATE TABLE presence_enseignant (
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

CREATE TABLE justificatif (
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

-- ------------------------------------------------------------------------------
-- 4. Seuils d'absence et Notifications
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS notification;
DROP TABLE IF EXISTS alerte;
DROP TABLE IF EXISTS seuil_absence;

CREATE TABLE seuil_absence (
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

CREATE TABLE alerte (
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

-- ------------------------------------------------------------------------------
-- 5. Module B : Conseil de Discipline
-- ------------------------------------------------------------------------------
DROP TABLE IF EXISTS archive;
DROP TABLE IF EXISTS recours;
DROP TABLE IF EXISTS sanction;
DROP TABLE IF EXISTS decision;
DROP TABLE IF EXISTS vote;
DROP TABLE IF EXISTS convocation;
DROP TABLE IF EXISTS dossier_seance_conseil;
DROP TABLE IF EXISTS membre_seance_conseil;
DROP TABLE IF EXISTS seance_conseil;
DROP TABLE IF EXISTS historique_evenement;
DROP TABLE IF EXISTS piece_jointe;
DROP TABLE IF EXISTS dossier_disciplinaire;
DROP TABLE IF EXISTS signalement;

CREATE TABLE signalement (
    id_signalement CHAR(36) NOT NULL,
    id_etudiant_concerne CHAR(36) NOT NULL,
    id_auteur CHAR(36) NOT NULL,
    source ENUM('MANUEL', 'AUTOMATIQUE') NOT NULL,
    id_alerte_source CHAR(36) NULL,
    motif VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    date_signalement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    est_doublon TINYINT(1) NOT NULL DEFAULT 0,
    id_signalement_parent CHAR(36) NULL,
    CONSTRAINT pk_signalement PRIMARY KEY (id_signalement),
    CONSTRAINT uq_signalement_alerte UNIQUE (id_alerte_source),
    CONSTRAINT fk_signalement_etudiant FOREIGN KEY (id_etudiant_concerne) REFERENCES etudiant (id_etudiant) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_signalement_auteur FOREIGN KEY (id_auteur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_signalement_alerte FOREIGN KEY (id_alerte_source) REFERENCES alerte (id_alerte) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_signalement_parent FOREIGN KEY (id_signalement_parent) REFERENCES signalement (id_signalement) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE dossier_disciplinaire (
    id_dossier CHAR(36) NOT NULL,
    id_etudiant CHAR(36) NOT NULL,
    id_signalement CHAR(36) NOT NULL,
    statut ENUM('SIGNALE', 'INSTRUIT', 'CONVOQUE', 'JUGE', 'CLOS') NOT NULL DEFAULT 'SIGNALE',
    date_ouverture DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_fermeture DATETIME NULL,
    qualification VARCHAR(500) NULL,
    id_instructeur CHAR(36) NULL,
    resume TEXT NULL,
    CONSTRAINT pk_dossier_disciplinaire PRIMARY KEY (id_dossier),
    CONSTRAINT uq_dossier_signalement UNIQUE (id_signalement),
    CONSTRAINT fk_dossier_etudiant FOREIGN KEY (id_etudiant) REFERENCES etudiant (id_etudiant) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_dossier_signalement FOREIGN KEY (id_signalement) REFERENCES signalement (id_signalement) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_dossier_instructeur FOREIGN KEY (id_instructeur) REFERENCES utilisateur (id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE piece_jointe (
    id_piece_jointe CHAR(36) NOT NULL,
    id_signalement CHAR(36) NULL,
    id_dossier CHAR(36) NULL,
    reference_fichier VARCHAR(500) NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    type_mime VARCHAR(100) NOT NULL,
    taille_fichier INT NOT NULL,
    description VARCHAR(255) NULL,
    date_ajout DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_ajoute_par CHAR(36) NOT NULL,
    CONSTRAINT pk_piece_jointe PRIMARY KEY (id_piece_jointe),
    CONSTRAINT fk_piece_jointe_signalement FOREIGN KEY (id_signalement) REFERENCES signalement (id_signalement) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_piece_jointe_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_piece_jointe_auteur FOREIGN KEY (id_ajoute_par) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_piece_jointe_parent CHECK (id_signalement IS NOT NULL OR id_dossier IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE historique_evenement (
    id_evenement CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    type_evenement ENUM('CREATION', 'MODIFICATION', 'SUPPRESSION', 'VALIDATION', 'REFUS', 'CONVOCATION', 'VOTE', 'DECISION', 'RECOURS', 'ARCHIVAGE') NOT NULL,
    description TEXT NOT NULL,
    date_evenement DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_acteur CHAR(36) NOT NULL,
    metadonnees JSON NULL,
    CONSTRAINT pk_historique_evenement PRIMARY KEY (id_evenement),
    CONSTRAINT fk_historique_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_historique_acteur FOREIGN KEY (id_acteur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE seance_conseil (
    id_seance_conseil CHAR(36) NOT NULL,
    date DATETIME NOT NULL,
    salle VARCHAR(100) NOT NULL,
    ordres_du_jour TEXT NOT NULL,
    statut VARCHAR(50) NOT NULL DEFAULT 'PLANIFIEE',
    id_president CHAR(36) NOT NULL,
    compte_rendu TEXT NULL,
    date_creation DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_seance_conseil PRIMARY KEY (id_seance_conseil),
    CONSTRAINT fk_seance_conseil_president FOREIGN KEY (id_president) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE membre_seance_conseil (
    id_membre_seance CHAR(36) NOT NULL,
    id_seance_conseil CHAR(36) NOT NULL,
    id_membre CHAR(36) NOT NULL,
    est_present TINYINT(1) NOT NULL DEFAULT 1,
    role_seance VARCHAR(100) NOT NULL DEFAULT 'ASSESSEUR',
    CONSTRAINT pk_membre_seance_conseil PRIMARY KEY (id_membre_seance),
    CONSTRAINT uq_membre_seance UNIQUE (id_seance_conseil, id_membre),
    CONSTRAINT fk_membre_seance_conseil FOREIGN KEY (id_seance_conseil) REFERENCES seance_conseil (id_seance_conseil) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_membre_seance_user FOREIGN KEY (id_membre) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE dossier_seance_conseil (
    id_dossier_seance CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    id_seance_conseil CHAR(36) NOT NULL,
    ordre_passage INT NULL,
    CONSTRAINT pk_dossier_seance_conseil PRIMARY KEY (id_dossier_seance),
    CONSTRAINT uq_dossier_seance UNIQUE (id_dossier, id_seance_conseil),
    CONSTRAINT fk_dossier_seance_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_dossier_seance_conseil FOREIGN KEY (id_seance_conseil) REFERENCES seance_conseil (id_seance_conseil) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE convocation (
    id_convocation CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    id_seance_conseil CHAR(36) NOT NULL,
    id_convoque CHAR(36) NOT NULL,
    qualite_convoque ENUM('ETUDIANT_CONCERNE', 'MEMBRE_CONSEIL', 'PRESIDENT_CONSEIL', 'TEMOIN', 'AUTRE_PERSONNE_CONCERNEE') NOT NULL,
    motif TEXT NOT NULL,
    date_convocation DATE NOT NULL,
    heure_convocation TIME NOT NULL,
    lieu_convocation VARCHAR(200) NOT NULL,
    date_envoi DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    accuse_reception TINYINT(1) NOT NULL DEFAULT 0,
    date_accuse DATETIME NULL,
    CONSTRAINT pk_convocation PRIMARY KEY (id_convocation),
    CONSTRAINT uq_convocation UNIQUE (id_dossier, id_seance_conseil, id_convoque),
    CONSTRAINT fk_convocation_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_convocation_seance FOREIGN KEY (id_seance_conseil) REFERENCES seance_conseil (id_seance_conseil) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_convocation_convoque FOREIGN KEY (id_convoque) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE vote (
    id_vote CHAR(36) NOT NULL,
    id_seance_conseil CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    id_membre CHAR(36) NOT NULL,
    valeur ENUM('POUR', 'CONTRE', 'ABSTENTION') NOT NULL,
    commentaire TEXT NULL,
    date_vote DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_vote PRIMARY KEY (id_vote),
    CONSTRAINT uq_vote_membre_dossier UNIQUE (id_seance_conseil, id_dossier, id_membre),
    CONSTRAINT fk_vote_seance FOREIGN KEY (id_seance_conseil) REFERENCES seance_conseil (id_seance_conseil) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_vote_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_vote_membre FOREIGN KEY (id_membre) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE decision (
    id_decision CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    id_seance_conseil CHAR(36) NOT NULL,
    intitule VARCHAR(500) NOT NULL,
    motifs TEXT NOT NULL,
    date_decision DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_redacteur CHAR(36) NOT NULL,
    est_definitive TINYINT(1) NOT NULL DEFAULT 0,
    CONSTRAINT pk_decision PRIMARY KEY (id_decision),
    CONSTRAINT uq_decision_dossier UNIQUE (id_dossier),
    CONSTRAINT fk_decision_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_decision_seance FOREIGN KEY (id_seance_conseil) REFERENCES seance_conseil (id_seance_conseil) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_decision_redacteur FOREIGN KEY (id_redacteur) REFERENCES utilisateur (id_utilisateur) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sanction (
    id_sanction CHAR(36) NOT NULL,
    id_decision CHAR(36) NOT NULL,
    type ENUM('AVERTISSEMENT', 'BLAME', 'EXCLUSION_TEMPORAIRE', 'EXCLUSION_DEFINITIVE', 'AUTRE') NOT NULL,
    description TEXT NOT NULL,
    date_debut DATE NOT NULL,
    date_fin DATE NULL,
    statut ENUM('ACTIVE', 'LEVEE', 'SUSPENDUE') NOT NULL DEFAULT 'ACTIVE',
    date_levee DATETIME NULL,
    id_leve_par CHAR(36) NULL,
    motif_levee TEXT NULL,
    CONSTRAINT pk_sanction PRIMARY KEY (id_sanction),
    CONSTRAINT fk_sanction_decision FOREIGN KEY (id_decision) REFERENCES decision (id_decision) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_sanction_leve_par FOREIGN KEY (id_leve_par) REFERENCES utilisateur (id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT chk_sanction_dates CHECK (date_fin IS NULL OR date_debut <= date_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE recours (
    id_recours CHAR(36) NOT NULL,
    id_decision CHAR(36) NOT NULL,
    id_etudiant CHAR(36) NOT NULL,
    motif TEXT NOT NULL,
    reference_fichier_recours VARCHAR(500) NULL,
    date_depot DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut ENUM('DEPOSE', 'EN_COURS', 'ACCEPTE', 'REJETE') NOT NULL DEFAULT 'DEPOSE',
    date_traitement DATETIME NULL,
    id_traite_par CHAR(36) NULL,
    reponse TEXT NULL,
    CONSTRAINT pk_recours PRIMARY KEY (id_recours),
    CONSTRAINT fk_recours_decision FOREIGN KEY (id_decision) REFERENCES decision (id_decision) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_recours_etudiant FOREIGN KEY (id_etudiant) REFERENCES etudiant (id_etudiant) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_recours_traite_par FOREIGN KEY (id_traite_par) REFERENCES utilisateur (id_utilisateur) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. Notifications et Archivage / Audit
-- ------------------------------------------------------------------------------
CREATE TABLE notification (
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
    CONSTRAINT fk_notification_alerte FOREIGN KEY (id_alerte) REFERENCES alerte (id_alerte) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_notification_convocation FOREIGN KEY (id_convocation) REFERENCES convocation (id_convocation) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_notification_decision FOREIGN KEY (id_decision) REFERENCES decision (id_decision) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_notification_statut ON notification(statut);

CREATE TABLE archive (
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

CREATE TABLE audit_log (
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

SET FOREIGN_KEY_CHECKS = 1;

-- Enregistrement de l'état consolidé dans schema_migrations
INSERT INTO schema_migrations (version, description) 
VALUES ('schema_consolidated_v1', 'Schéma DDL complet consolidé des 33 tables')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
