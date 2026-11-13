-- ==============================================================================
-- Migration: 005_create_disciplinary_tables.sql
-- Description: Module B - Conseil de discipline (signalement, instruction, convocations, séances, votes, décisions, sanctions et recours)
-- ==============================================================================

-- 1. Table Signalement (Point d'entrée : manuel ou automatique depuis une alerte)
CREATE TABLE IF NOT EXISTS signalement (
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

CREATE INDEX idx_signalement_etudiant ON signalement(id_etudiant_concerne);

-- 2. Table DossierDisciplinaire (Instruction et workflow : SIGNALE -> INSTRUIT -> CONVOQUE -> JUGE -> CLOS)
CREATE TABLE IF NOT EXISTS dossier_disciplinaire (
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

CREATE INDEX idx_dossier_statut ON dossier_disciplinaire(statut);

-- 3. Table PieceJointe (Rattachable au signalement et/ou au dossier d'instruction)
CREATE TABLE IF NOT EXISTS piece_jointe (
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

-- 4. Table HistoriqueEvenement (Journal immuable de traçabilité des étapes du dossier)
CREATE TABLE IF NOT EXISTS historique_evenement (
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

-- 5. Table SeanceConseil (Audience du conseil de discipline)
CREATE TABLE IF NOT EXISTS seance_conseil (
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

-- 6. Table MembreSeanceConseil (Composition de la commission et présence)
CREATE TABLE IF NOT EXISTS membre_seance_conseil (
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

-- 7. Table DossierSeanceConseil (Inscription des affaires à l'ordre du jour)
CREATE TABLE IF NOT EXISTS dossier_seance_conseil (
    id_dossier_seance CHAR(36) NOT NULL,
    id_dossier CHAR(36) NOT NULL,
    id_seance_conseil CHAR(36) NOT NULL,
    ordre_passage INT NULL,
    CONSTRAINT pk_dossier_seance_conseil PRIMARY KEY (id_dossier_seance),
    CONSTRAINT uq_dossier_seance UNIQUE (id_dossier, id_seance_conseil),
    CONSTRAINT fk_dossier_seance_dossier FOREIGN KEY (id_dossier) REFERENCES dossier_disciplinaire (id_dossier) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_dossier_seance_conseil FOREIGN KEY (id_seance_conseil) REFERENCES seance_conseil (id_seance_conseil) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Table Convocation (Convocations officielles destinées aux différentes parties)
CREATE TABLE IF NOT EXISTS convocation (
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

-- 9. Table Vote (Scrutin individuel et secret par dossier lors de l'audience)
CREATE TABLE IF NOT EXISTS vote (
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

-- 10. Table Decision (Délibération officielle rendue par le conseil)
CREATE TABLE IF NOT EXISTS decision (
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

-- 11. Table Sanction (Sanctions disciplinaires prononcées et suivi de la levée)
CREATE TABLE IF NOT EXISTS sanction (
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

-- 12. Table Recours (Contestation de la décision déposée par l'étudiant)
CREATE TABLE IF NOT EXISTS recours (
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

-- 13. Liaisons différées dans la table Notification
ALTER TABLE notification
    ADD CONSTRAINT fk_notification_convocation FOREIGN KEY (id_convocation) REFERENCES convocation (id_convocation) ON DELETE SET NULL ON UPDATE CASCADE,
    ADD CONSTRAINT fk_notification_decision FOREIGN KEY (id_decision) REFERENCES decision (id_decision) ON DELETE SET NULL ON UPDATE CASCADE;

-- Enregistrement de la migration
INSERT INTO schema_migrations (version, description) 
VALUES ('005_create_disciplinary_tables', 'Création du module conseil de discipline et liaison aux notifications')
ON DUPLICATE KEY UPDATE applied_at = CURRENT_TIMESTAMP;
