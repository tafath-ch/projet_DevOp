
// ==========================================
// PROJET : Gestion des absences et conseil de discipline
// BASE : GestionAbsencesDiscipline
// FICHIER : 01_create_collections.js
// ==========================================

use("GestionAbsencesDiscipline");

// Collections du Module A et du Module B
const collections = [
  // Module A : Gestion des absences
  "utilisateurs",
  "etudiants",
  "enseignants",
  "personnels_administration",
  "groupes",
  "modules",
  "emplois_du_temps",
  "seances",
  "absences",
  "justificatifs",
  "seuils",
  "notifications",

  // Module B : Conseil de discipline
  "signalements",
  "dossiers_disciplinaires",
  "pieces_jointes",
  "convocations",
  "seances_conseil",
  "participations_conseil",
  "votes",
  "decisions",
  "sanctions",
  "recours",
  "archives",
  "historiques_dossiers"
];

// Création sans supprimer les collections existantes
collections.forEach((nom) => {
  if (!db.getCollectionNames().includes(nom)) {
    db.createCollection(nom);
    print("Collection créée : " + nom);
  } else {
    print("Collection déjà existante : " + nom);
  }
});

print("Création des collections terminée.");
