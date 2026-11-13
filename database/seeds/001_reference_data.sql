-- ==============================================================================
-- Seed: 001_reference_data.sql
-- Description: Insertion des rôles fondamentaux et du référentiel de permissions RBAC
-- ==============================================================================

-- 1. Insertion des Rôles Réglementaires
INSERT INTO role (id_role, nom, description) VALUES
('r0000001-0000-0000-0000-000000000001', 'ETUDIANT', 'Étudiant inscrit : consultation absences, dépôt justificatifs et recours'),
('r0000001-0000-0000-0000-000000000002', 'ENSEIGNANT', 'Enseignant : saisie des présences et signalement d incidents'),
('r0000001-0000-0000-0000-000000000003', 'ADMINISTRATION', 'Scolarité : validation des justificatifs, gestion des seuils et instruction'),
('r0000001-0000-0000-0000-000000000004', 'RESPONSABLE_DEPARTEMENT', 'Chef de département : vue globale, statistiques et supervision'),
('r0000001-0000-0000-0000-000000000005', 'MEMBRE_CONSEIL', 'Membre de la commission de discipline : consultation des dossiers et vote'),
('r0000001-0000-0000-0000-000000000006', 'PRESIDENT_CONSEIL', 'Président du conseil : conduite de séance, validation du PV et décision'),
('r0000001-0000-0000-0000-000000000007', 'ADMINISTRATEUR', 'Administrateur système : gestion des comptes, rôles et paramètres')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- 2. Insertion du Référentiel des Permissions Atomiques
INSERT INTO permission (id_permission, code, description) VALUES
-- Module A : Absences & Justificatifs
('p0000001-0000-0000-0000-000000000001', 'ABSENCE_VIEW_OWN', 'Consulter son propre état d assiduité'),
('p0000001-0000-0000-0000-000000000002', 'ABSENCE_VIEW_ALL', 'Consulter l ensemble des absences du département/groupe'),
('p0000001-0000-0000-0000-000000000003', 'ABSENCE_RECORD', 'Saisir et modifier les feuilles de présence d une séance'),
('p0000001-0000-0000-0000-000000000004', 'JUSTIFICATIF_SUBMIT', 'Déposer un justificatif médical ou administratif'),
('p0000001-0000-0000-0000-000000000005', 'JUSTIFICATIF_VALIDATE', 'Valider ou refuser les justificatifs déposés'),
('p0000001-0000-0000-0000-000000000006', 'THRESHOLD_MANAGE', 'Configurer et activer les règles de seuils d absence'),
('p0000001-0000-0000-0000-000000000007', 'STATISTICS_EXPORT', 'Exporter les bilans d assiduité en formats PDF et Excel'),

-- Module B : Conseil de Discipline
('p0000002-0000-0000-0000-000000000001', 'INCIDENT_REPORT', 'Créer un signalement d incident ou d assiduité critique'),
('p0000002-0000-0000-0000-000000000002', 'DOSSIER_INSTRUCT', 'Instruire et qualifier les faits d un dossier disciplinaire'),
('p0000002-0000-0000-0000-000000000003', 'CONVOCATION_GENERATE', 'Générer et notifier les convocations aux audiences'),
('p0000002-0000-0000-0000-000000000004', 'COUNCIL_PLAN', 'Planifier les séances du conseil et l ordre du jour'),
('p0000002-0000-0000-0000-000000000005', 'VOTE_SUBMIT', 'Émettre un vote délibératif sur un dossier examiné'),
('p0000002-0000-0000-0000-000000000006', 'DECISION_VALIDATE', 'Rédiger et signer la décision formelle du conseil'),
('p0000002-0000-0000-0000-000000000007', 'SANCTION_LIFT', 'Prononcer et enregistrer la levée anticipée d une sanction'),
('p0000002-0000-0000-0000-000000000008', 'RECOURSE_SUBMIT', 'Déposer un recours gracieux ou hiérarchique'),
('p0000002-0000-0000-0000-000000000009', 'RECOURSE_PROCESS', 'Instruire et statuer sur un recours déposé'),
('p0000002-0000-0000-0000-000000000010', 'DOSSIER_ARCHIVE', 'Clôturer et sceller l archive sécurisée d un dossier'),

-- Administration & Système
('p0000003-0000-0000-0000-000000000001', 'USER_MANAGE', 'Créer, désactiver et gérer les utilisateurs et rôles'),
('p0000003-0000-0000-0000-000000000002', 'AUDIT_VIEW', 'Consulter les journaux d audit et de traçabilité')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- 3. Matrice d'Attribution Rôle - Permissions (RolePermission)

-- Rôle : ETUDIANT
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000001', 'p0000001-0000-0000-0000-000000000001'), -- ABSENCE_VIEW_OWN
(UUID(), 'r0000001-0000-0000-0000-000000000001', 'p0000001-0000-0000-0000-000000000004'), -- JUSTIFICATIF_SUBMIT
(UUID(), 'r0000001-0000-0000-0000-000000000001', 'p0000002-0000-0000-0000-000000000008'); -- RECOURSE_SUBMIT

-- Rôle : ENSEIGNANT
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000002', 'p0000001-0000-0000-0000-000000000003'), -- ABSENCE_RECORD
(UUID(), 'r0000001-0000-0000-0000-000000000002', 'p0000002-0000-0000-0000-000000000001'); -- INCIDENT_REPORT

-- Rôle : ADMINISTRATION
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000001-0000-0000-0000-000000000002'), -- ABSENCE_VIEW_ALL
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000001-0000-0000-0000-000000000005'), -- JUSTIFICATIF_VALIDATE
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000001-0000-0000-0000-000000000006'), -- THRESHOLD_MANAGE
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000001-0000-0000-0000-000000000007'), -- STATISTICS_EXPORT
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000002-0000-0000-0000-000000000001'), -- INCIDENT_REPORT
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000002-0000-0000-0000-000000000002'), -- DOSSIER_INSTRUCT
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000002-0000-0000-0000-000000000003'), -- CONVOCATION_GENERATE
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000002-0000-0000-0000-000000000004'), -- COUNCIL_PLAN
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000002-0000-0000-0000-000000000007'), -- SANCTION_LIFT
(UUID(), 'r0000001-0000-0000-0000-000000000003', 'p0000002-0000-0000-0000-000000000010'); -- DOSSIER_ARCHIVE

-- Rôle : RESPONSABLE_DEPARTEMENT
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000004', 'p0000001-0000-0000-0000-000000000002'), -- ABSENCE_VIEW_ALL
(UUID(), 'r0000001-0000-0000-0000-000000000004', 'p0000001-0000-0000-0000-000000000007'), -- STATISTICS_EXPORT
(UUID(), 'r0000001-0000-0000-0000-000000000004', 'p0000002-0000-0000-0000-000000000001'), -- INCIDENT_REPORT
(UUID(), 'r0000001-0000-0000-0000-000000000004', 'p0000002-0000-0000-0000-000000000009'); -- RECOURSE_PROCESS

-- Rôle : MEMBRE_CONSEIL
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000005', 'p0000002-0000-0000-0000-000000000005'); -- VOTE_SUBMIT

-- Rôle : PRESIDENT_CONSEIL
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000006', 'p0000002-0000-0000-0000-000000000004'), -- COUNCIL_PLAN
(UUID(), 'r0000001-0000-0000-0000-000000000006', 'p0000002-0000-0000-0000-000000000005'), -- VOTE_SUBMIT
(UUID(), 'r0000001-0000-0000-0000-000000000006', 'p0000002-0000-0000-0000-000000000006'); -- DECISION_VALIDATE

-- Rôle : ADMINISTRATEUR (Droits globaux et d'audit)
INSERT IGNORE INTO role_permission (id_role_permission, id_role, id_permission) VALUES
(UUID(), 'r0000001-0000-0000-0000-000000000007', 'p0000003-0000-0000-0000-000000000001'), -- USER_MANAGE
(UUID(), 'r0000001-0000-0000-0000-000000000007', 'p0000003-0000-0000-0000-000000000002'); -- AUDIT_VIEW
