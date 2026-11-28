
// ==========================================
// PROJET : Gestion des absences et conseil de discipline
// FICHIER : 02_create_indexes.js
// ==========================================

use("GestionAbsencesDiscipline");

// Utilisateurs
db.utilisateurs.createIndex({ email: 1 }, { unique: true });
db.utilisateurs.createIndex({ roles: 1 });

// Profils
db.etudiants.createIndex({ matricule: 1 }, { unique: true });
db.etudiants.createIndex({ userId: 1 }, { unique: true });
db.etudiants.createIndex({ groupeId: 1 });

db.enseignants.createIndex({ userId: 1 }, { unique: true });
db.personnels_administration.createIndex(
  { userId: 1 },
  { unique: true }
);

// Groupes et modules
db.groupes.createIndex({ code: 1 }, { unique: true });
db.modules.createIndex({ code: 1 }, { unique: true });

// Emploi du temps et séances
db.emplois_du_temps.createIndex({ groupeId: 1, jour: 1 });
db.seances.createIndex({
  date: 1,
  groupeId: 1,
  moduleId: 1
});

// Absences et justificatifs
db.absences.createIndex(
  { etudiantId: 1, seanceId: 1 },
  { unique: true }
);
db.absences.createIndex({ etudiantId: 1, statut: 1 });
db.absences.createIndex({ seanceId: 1 });

db.justificatifs.createIndex({ absenceId: 1 });
db.justificatifs.createIndex({ etudiantId: 1, statut: 1 });

// Seuils et notifications
db.seuils.createIndex(
  { groupeId: 1, moduleId: 1 },
  { unique: true }
);
db.notifications.createIndex({
  utilisateurId: 1,
  dateCreation: -1
});

// Signalements et dossiers
db.signalements.createIndex({
  etudiantId: 1,
  dateSignalement: -1
});
db.dossiers_disciplinaires.createIndex({
  etudiantId: 1,
  statut: 1
});
db.pieces_jointes.createIndex({ dossierId: 1 });

// Convocations et conseil
db.convocations.createIndex({
  dossierId: 1,
  destinataireId: 1
});
db.seances_conseil.createIndex({ date: 1 });

db.participations_conseil.createIndex(
  { seanceConseilId: 1, membreId: 1 },
  { unique: true }
);

db.votes.createIndex(
  { dossierId: 1, membreId: 1 },
  { unique: true }
);

// Décisions, sanctions et recours
db.decisions.createIndex({ dossierId: 1 });
db.sanctions.createIndex({ decisionId: 1 });
db.recours.createIndex({ decisionId: 1 });
db.archives.createIndex({ dossierId: 1 }, { unique: true });
db.historiques_dossiers.createIndex({
  dossierId: 1,
  dateAction: -1
});

print("Création des index terminée.");
