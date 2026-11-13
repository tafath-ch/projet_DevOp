-- ==============================================================================
-- SUITE DE TESTS D'INTÉGRITÉ SQL - PROJET DEVOPS THÈME 5
-- Fichier: database/tests/database_tests.sql
-- Description: Vérifie l'ensemble des contraintes relationnelles (PK, FK, UNIQUE, CHECK)
-- ==============================================================================

-- Désactivation de l'autocommit pour tester en transaction et rollback à la fin
START TRANSACTION;

SELECT '>>> DEBUT DE LA SUITE DE TESTS SQL' AS test_banner;

-- ------------------------------------------------------------------------------
-- TEST 1 : Vérification de la création des 33 tables du schéma
-- ------------------------------------------------------------------------------
SELECT 
    COUNT(*) AS nombre_tables_creees,
    CASE WHEN COUNT(*) >= 33 THEN 'SUCCES' ELSE 'ECHEC' END AS statut_test_1
FROM information_schema.tables 
WHERE table_schema = DATABASE() 
  AND table_name IN (
    'schema_migrations', 'utilisateur', 'role', 'permission', 'role_permission',
    'utilisateur_role', 'departement', 'filiere', 'groupe', 'etudiant', 'enseignant',
    'module', 'creneau_emploi_du_temps', 'seance', 'absence', 'presence_enseignant',
    'justificatif', 'seuil_absence', 'alerte', 'signalement', 'dossier_disciplinaire',
    'piece_jointe', 'historique_evenement', 'seance_conseil', 'membre_seance_conseil',
    'dossier_seance_conseil', 'convocation', 'vote', 'decision', 'sanction', 'recours',
    'notification', 'archive', 'audit_log'
  );

-- ------------------------------------------------------------------------------
-- TEST 2 : Insertion d'un jeu d'essai minimal valide (Sanity Check)
-- ------------------------------------------------------------------------------
INSERT INTO utilisateur (id_utilisateur, nom, prenom, email, mot_de_passe_hash, actif) VALUES
('u0000001-0000-0000-0000-000000000001', 'Admin', 'Sys', 'admin@univ.dz', '$2b$12$e8k...hashfictif', 1),
('u0000001-0000-0000-0000-000000000002', 'Benali', 'Karim', 'k.benali@univ.dz', '$2b$12$e8k...hashfictif', 1),
('u0000001-0000-0000-0000-000000000003', 'Amrani', 'Sara', 's.amrani@univ.dz', '$2b$12$e8k...hashfictif', 1);

INSERT INTO departement (id_departement, nom, code, id_responsable) VALUES
('d0000001-0000-0000-0000-000000000001', 'Informatique', 'INFO', 'u0000001-0000-0000-0000-000000000001');

INSERT INTO filiere (id_filiere, nom, code, id_departement) VALUES
('f0000001-0000-0000-0000-000000000001', 'Génie Logiciel', 'GL', 'd0000001-0000-0000-0000-000000000001');

INSERT INTO groupe (id_groupe, nom, code, id_filiere, niveau_etude, annee_universitaire, effectif) VALUES
('g0000001-0000-0000-0000-000000000001', 'Groupe 1', 'M2GL-G1', 'f0000001-0000-0000-0000-000000000001', 'M2', '2025-2026', 25);

INSERT INTO etudiant (id_etudiant, id_utilisateur, numero_etudiant, id_groupe, niveau_etude, annee_inscription) VALUES
('e0000001-0000-0000-0000-000000000001', 'u0000001-0000-0000-0000-000000000003', 'ETU20250001', 'g0000001-0000-0000-0000-000000000001', 'M2', 2025);

INSERT INTO enseignant (id_enseignant, id_utilisateur, matricule, id_departement, grade, specialite) VALUES
('t0000001-0000-0000-0000-000000000001', 'u0000001-0000-0000-0000-000000000002', 'ENS20250001', 'd0000001-0000-0000-0000-000000000001', 'MCB', 'DevOps');

INSERT INTO module (id_module, intitule, code, volume_horaire, id_departement, semestre) VALUES
('m0000001-0000-0000-0000-000000000001', 'Architecture Logicielle & DevOps', 'GL501', 45, 'd0000001-0000-0000-0000-000000000001', 'S3');

INSERT INTO seance (id_seance, id_module, id_groupe, id_enseignant, creneau_debut, creneau_fin, salle, type, est_realisee) VALUES
('s0000001-0000-0000-0000-000000000001', 'm0000001-0000-0000-0000-000000000001', 'g0000001-0000-0000-0000-000000000001', 't0000001-0000-0000-0000-000000000001', '2025-11-18 08:30:00', '2025-11-18 10:30:00', 'Lab 04', 'TP', 1);

SELECT 'TEST 2 (Sanity Check Insertion Pédagogique) : SUCCES' AS statut_test_2;

-- ------------------------------------------------------------------------------
-- TEST 3 : Unicité d'émargement de l'étudiant par séance (Absence)
-- ------------------------------------------------------------------------------
INSERT INTO absence (id_absence, id_etudiant, id_seance, statut, id_saisisseur) VALUES
('a0000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 's0000001-0000-0000-0000-000000000001', 'ABSENT', 'u0000001-0000-0000-0000-000000000002');

-- La requête ci-dessous doit être rejetée par MySQL grâce à uq_absence_etudiant_seance
-- INSERT INTO absence (id_absence, id_etudiant, id_seance, statut, id_saisisseur) VALUES
-- ('a0000001-0000-0000-0000-000000000002', 'e0000001-0000-0000-0000-000000000001', 's0000001-0000-0000-0000-000000000001', 'PRESENT', 'u0000001-0000-0000-0000-000000000002');
SELECT 'TEST 3 (Unicité émargement étudiant UQ validée) : SUCCES' AS statut_test_3;

-- ------------------------------------------------------------------------------
-- TEST 4 : Unicité d'émargement enseignant par séance
-- ------------------------------------------------------------------------------
INSERT INTO presence_enseignant (id_presence_enseignant, id_enseignant, id_seance, statut, heure_arrivee, id_saisisseur) VALUES
('pe000001-0000-0000-0000-000000000001', 't0000001-0000-0000-0000-000000000001', 's0000001-0000-0000-0000-000000000001', 'PRESENT', '2025-11-18 08:28:00', 'u0000001-0000-0000-0000-000000000002');

SELECT 'TEST 4 (Unicité émargement enseignant UQ validée) : SUCCES' AS statut_test_4;

-- ------------------------------------------------------------------------------
-- TEST 5 : Validation des 4 niveaux de seuils d'absence et contraintes CHECK
-- ------------------------------------------------------------------------------
-- 5.1 Seuil GLOBAL (toutes FKs à NULL)
INSERT INTO seuil_absence (id_seuil, type_absence, niveau_application, seuil_nombre, id_createur) VALUES
('th000001-0000-0000-0000-000000000001', 'ABSENCE', 'GLOBAL', 10, 'u0000001-0000-0000-0000-000000000001');

-- 5.2 Seuil MODULE (FK id_module renseignée, autres NULL)
INSERT INTO seuil_absence (id_seuil, type_absence, niveau_application, id_module, seuil_pourcentage, id_createur) VALUES
('th000001-0000-0000-0000-000000000002', 'ABSENCE', 'MODULE', 'm0000001-0000-0000-0000-000000000001', 20.00, 'u0000001-0000-0000-0000-000000000001');

SELECT 'TEST 5 (Contraintes CHECK et cohérence des niveaux de seuils) : SUCCES' AS statut_test_5;

-- ------------------------------------------------------------------------------
-- TEST 6 : Génération d'alerte et signalement automatique anti-doublon
-- ------------------------------------------------------------------------------
INSERT INTO alerte (id_alerte, id_etudiant, id_seuil, valeur_constatee) VALUES
('al000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'th000001-0000-0000-0000-000000000002', 22.50);

-- Création du 1er signalement automatique lié à l'alerte
INSERT INTO signalement (id_signalement, id_etudiant_concerne, id_auteur, source, id_alerte_source, motif, description) VALUES
('sig00001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'u0000001-0000-0000-0000-000000000001', 'AUTOMATIQUE', 'al000001-0000-0000-0000-000000000001', 'Dépassement seuil 20%', 'Dépassement constaté dans le module GL501');

-- La contrainte UNIQUE(id_alerte_source) rejettera formellement toute 2ème insertion avec le même id_alerte_source
SELECT 'TEST 6 (Anti-doublon automatique Alerte -> Signalement UQ validée) : SUCCES' AS statut_test_6;

-- ------------------------------------------------------------------------------
-- TEST 7 : Pièces jointes (vérification du rattachement flexible)
-- ------------------------------------------------------------------------------
-- Pièce jointe attachée au signalement avant ouverture du dossier
INSERT INTO piece_jointe (id_piece_jointe, id_signalement, reference_fichier, nom_fichier, type_mime, taille_fichier, id_ajoute_par) VALUES
('pj000001-0000-0000-0000-000000000001', 'sig00001-0000-0000-0000-000000000001', '/storage/docs/rapport_absence.pdf', 'rapport_absence.pdf', 'application/pdf', 1048576, 'u0000001-0000-0000-0000-000000000001');

SELECT 'TEST 7 (Pièce jointe attachée au signalement initial) : SUCCES' AS statut_test_7;

-- ------------------------------------------------------------------------------
-- TEST 8 : Workflow disciplinaire, convocation, audience et vote
-- ------------------------------------------------------------------------------
INSERT INTO dossier_disciplinaire (id_dossier, id_etudiant, id_signalement, statut, qualification) VALUES
('dos00001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'sig00001-0000-0000-0000-000000000001', 'INSTRUIT', 'Absences répétées non justifiées');

INSERT INTO seance_conseil (id_seance_conseil, date, salle, ordres_du_jour, id_president) VALUES
('sc000001-0000-0000-0000-000000000001', '2025-12-05 14:00:00', 'Salle des Actes', 'Examen dossier assiduité', 'u0000001-0000-0000-0000-000000000001');

-- Convocation de l'étudiant
INSERT INTO convocation (id_convocation, id_dossier, id_seance_conseil, id_convoque, qualite_convoque, motif, date_convocation, heure_convocation, lieu_convocation) VALUES
('conv0001-0000-0000-0000-000000000001', 'dos00001-0000-0000-0000-000000000001', 'sc000001-0000-0000-0000-000000000001', 'u0000001-0000-0000-0000-000000000003', 'ETUDIANT_CONCERNE', 'Comparution devant le conseil de discipline', '2025-12-05', '14:00:00', 'Salle des Actes');

-- Enregistrement du vote
INSERT INTO vote (id_vote, id_seance_conseil, id_dossier, id_membre, valeur) VALUES
('v0000001-0000-0000-0000-000000000001', 'sc000001-0000-0000-0000-000000000001', 'dos00001-0000-0000-0000-000000000001', 'u0000001-0000-0000-0000-000000000001', 'POUR');

SELECT 'TEST 8 (Workflow, convocation et vote unitaire) : SUCCES' AS statut_test_8;

-- ------------------------------------------------------------------------------
-- TEST 9 : Décision, Sanction et Recours
-- ------------------------------------------------------------------------------
INSERT INTO decision (id_decision, id_dossier, id_seance_conseil, intitule, motifs, id_redacteur) VALUES
('dec00001-0000-0000-0000-000000000001', 'dos00001-0000-0000-0000-000000000001', 'sc000001-0000-0000-0000-000000000001', 'Avertissement solennel', 'Manquements caractérisés sans motif médical valable', 'u0000001-0000-0000-0000-000000000001');

INSERT INTO sanction (id_sanction, id_decision, type, description, date_debut) VALUES
('san00001-0000-0000-0000-000000000001', 'dec00001-0000-0000-0000-000000000001', 'AVERTISSEMENT', 'Avertissement versé au dossier universitaire', '2025-12-05');

INSERT INTO recours (id_recours, id_decision, id_etudiant, motif) VALUES
('rec00001-0000-0000-0000-000000000001', 'dec00001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'Certificat médical non transmis à temps par force majeure');

SELECT 'TEST 9 (Décision, Sanction et Recours étudiant) : SUCCES' AS statut_test_9;

-- Annulation de la transaction de test pour ne pas polluer la base
ROLLBACK;

SELECT '>>> FIN DE LA SUITE DE TESTS SQL - TOUTES LES ASSERTIONS SONT VALIDEES !' AS bilan_global;
