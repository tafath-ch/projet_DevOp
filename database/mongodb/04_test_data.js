/*********Bloc 1 — Préparation et groupes******* */
use("GestionAbsencesDiscipline");

// Jeu de données fictives.
// Le champ _seed permet de reconnaître ces données de test.

const now = new Date();

const daysAgo = (number) =>
  new Date(now.getTime() - number * 24 * 60 * 60 * 1000);

const daysAhead = (number) =>
  new Date(now.getTime() + number * 24 * 60 * 60 * 1000);

const newId = () => new ObjectId();

// Nettoyer uniquement les données de test précédentes.
// Ne supprime pas les données qui ne portent pas _seed: true.
const collectionsToClean = [
  "historiques_dossiers",
  "archives",
  "recours",
  "sanctions",
  "decisions",
  "votes",
  "participations_conseil",
  "convocations",
  "pieces_jointes",
  "seances_conseil",
  "dossiers_disciplinaires",
  "signalements",
  "notifications",
  "justificatifs",
  "absences",
  "seances",
  "emplois_du_temps",
  "seuils",
  "modules",
  "groupes",
  "personnels_administration",
  "enseignants",
  "etudiants",
  "utilisateurs"
];

collectionsToClean.forEach((name) => {
  db.getCollection(name).deleteMany({ _seed: true });
});

// 3 groupes de démonstration
const groupes = [
  {
    _id: newId(),
    code: "GL-M1-A",
    nom: "Génie logiciel M1 - Groupe A",
    niveau: "Master 1",
    specialite: "Génie logiciel",
    anneeUniversitaire: "2026-2027",
    effectif: 10,
    _seed: true
  },
  {
    _id: newId(),
    code: "GL-M1-B",
    nom: "Génie logiciel M1 - Groupe B",
    niveau: "Master 1",
    specialite: "Génie logiciel",
    anneeUniversitaire: "2026-2027",
    effectif: 10,
    _seed: true
  },
  {
    _id: newId(),
    code: "GL-M2-A",
    nom: "Génie logiciel M2 - Groupe A",
    niveau: "Master 2",
    specialite: "Génie logiciel",
    anneeUniversitaire: "2026-2027",
    effectif: 10,
    _seed: true
  }
];

db.groupes.insertMany(groupes);

print("Groupes insérés : " + groupes.length);
  
//*****Bloc 2 — Modules******** */


const nomsModules = [
  "Architecture logicielle",
  "Développement web",
  "Bases de données",
  "Sécurité informatique",
  "Génie logiciel",
  "Cloud et DevOps",
  "Intelligence artificielle",
  "Gestion de projets"
];

const modules = nomsModules.map((nom, index) => ({
  _id: newId(),
  code: "INF" + String(index + 1).padStart(2, "0"),
  nom: nom,
  description: "Module de démonstration du projet.",
  coefficient: index < 4 ? 2 : 1,
  volumeHoraire: 45,
  niveau: index < 4 ? "Master 1" : "Master 2",
  semestre: index < 4 ? "S1" : "S2",
  _seed: true
}));

db.modules.insertMany(modules);

print("Modules insérés : " + modules.length);

/**Bloc 3 — Utilisateurs : 30 étudiants, 10 enseignants et 5 agents administratifs* */


const utilisateurs = [];
const utilisateursEtudiants = [];
const utilisateursEnseignants = [];
const utilisateursAdministration = [];

// Hash bcrypt valide correspondant au mot de passe de démonstration : Test1234!
const hashFictif =
  "$2b$10$aeu7GKs8FYoYckUhigjSHu4kvhOclJU9WHg.zGdxkP7gQn5aHC/Ve";

// 30 étudiants
for (let i = 1; i <= 30; i++) {
  const utilisateur = {
    _id: newId(),
    nom: "Etudiant" + i,
    prenom: "Test" + i,
    email: "etudiant" + String(i).padStart(2, "0") + "@exemple.test",
    motDePasseHash: hashFictif,
    telephone: "055000" + String(i).padStart(4, "0"),
    roles: ["ETUDIANT"],
    actif: true,
    dateCreation: daysAgo(120),
    derniereConnexion: null,
    _seed: true
  };

  utilisateurs.push(utilisateur);
  utilisateursEtudiants.push(utilisateur);
}

// 10 enseignants
for (let i = 1; i <= 10; i++) {
  const roles = ["ENSEIGNANT"];

  if (i <= 4) {
    roles.push("MEMBRE_CONSEIL");
  }

  const utilisateur = {
    _id: newId(),
    nom: "Enseignant" + i,
    prenom: "Prof" + i,
    email: "enseignant" + String(i).padStart(2, "0") + "@exemple.test",
    motDePasseHash: hashFictif,
    telephone: "056000" + String(i).padStart(4, "0"),
    roles: roles,
    actif: true,
    dateCreation: daysAgo(500),
    derniereConnexion: null,
    _seed: true
  };

  utilisateurs.push(utilisateur);
  utilisateursEnseignants.push(utilisateur);
}

// 5 agents administratifs
for (let i = 1; i <= 5; i++) {
  const roles = ["PERSONNEL_ADMINISTRATIF"];

  if (i === 1) {
    roles.push("ADMIN", "RESPONSABLE_DEPARTEMENT", "MEMBRE_CONSEIL");
  }

  if (i === 2) {
    roles.push("MEMBRE_CONSEIL");
  }

  const utilisateur = {
    _id: newId(),
    nom: "Administration" + i,
    prenom: "Agent" + i,
    email: "admin" + String(i).padStart(2, "0") + "@exemple.test",
    motDePasseHash: hashFictif,
    telephone: "057000" + String(i).padStart(4, "0"),
    roles: roles,
    actif: true,
    dateCreation: daysAgo(700),
    derniereConnexion: null,
    _seed: true
  };

  utilisateurs.push(utilisateur);
  utilisateursAdministration.push(utilisateur);
}

db.utilisateurs.insertMany(utilisateurs);

print("Utilisateurs insérés : " + utilisateurs.length);

/*****Bloc 4 — Profils étudiants***** */


const etudiants = utilisateursEtudiants.map((utilisateur, index) => ({
  _id: newId(),
  userId: utilisateur._id,
  matricule: "ETU" + String(index + 1).padStart(3, "0"),
  dateNaissance: new Date(2002 + (index % 4), index % 12, 10),
  adresse: ["Oran", "Mostaganem", "Sidi Bel Abbès"][index % 3],
  niveau: groupes[index % groupes.length].niveau,
  groupeId: groupes[index % groupes.length]._id,
  dateInscription: daysAgo(300),
  _seed: true
}));

db.etudiants.insertMany(etudiants);

print("Profils étudiants insérés : " + etudiants.length);

/*****************Bloc 5 — Profils enseignants******************* */


const enseignants = utilisateursEnseignants.map((utilisateur, index) => ({
  _id: newId(),
  userId: utilisateur._id,
  matriculeEnseignant: "ENS" + String(index + 1).padStart(3, "0"),
  specialite: [
    "Génie logiciel",
    "Bases de données",
    "Réseaux",
    "Sécurité informatique",
    "Développement web"
  ][index % 5],
  grade: [
    "Maître assistant",
    "Maître de conférences",
    "Professeur"
  ][index % 3],
  departement: "Informatique",
  bureau: "B" + (10 + index),
  dateRecrutement: new Date(2018 + (index % 7), 8, 1),
  statut: "ACTIF",
  _seed: true
}));

db.enseignants.insertMany(enseignants);

print("Profils enseignants insérés : " + enseignants.length);

/*************Bloc 6 — Personnel administratif*************** */


const personnels = utilisateursAdministration.map((utilisateur, index) => ({
  _id: newId(),
  userId: utilisateur._id,
  matriculePersonnel: "ADM" + String(index + 1).padStart(3, "0"),
  fonction: [
    "Administrateur",
    "Agent de scolarité",
    "Responsable administratif",
    "Gestionnaire",
    "Secrétaire"
  ][index],
  service: "Scolarité",
  departement: "Informatique",
  _seed: true
}));

db.personnels_administration.insertMany(personnels);

print("Profils administratifs insérés : " + personnels.length);

/****Bloc 7 — Emplois du temps et séances*** */


const jours = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi"];
const emploisDuTemps = [];

groupes.forEach((groupe, indexGroupe) => {
  modules.forEach((module, indexModule) => {
    emploisDuTemps.push({
      _id: newId(),
      groupeId: groupe._id,
      moduleId: module._id,
      enseignantId: enseignants[(indexGroupe + indexModule) % enseignants.length]._id,
      jour: jours[indexModule % jours.length],
      heureDebut: indexModule % 2 === 0 ? "08:30" : "10:00",
      heureFin: indexModule % 2 === 0 ? "10:00" : "11:30",
      salle: "Salle " + (100 + indexGroupe * 10 + indexModule),
      _seed: true
    });
  });
});

db.emplois_du_temps.insertMany(emploisDuTemps);

const seances = emploisDuTemps.map((emploi, index) => ({
  _id: newId(),
  emploiDuTempsId: emploi._id,
  groupeId: emploi.groupeId,
  moduleId: emploi.moduleId,
  enseignantId: emploi.enseignantId,
  date: daysAgo(24 - (index % 20)),
  heureDebut: emploi.heureDebut,
  heureFin: emploi.heureFin,
  salle: emploi.salle,
  statut: "TERMINEE",
  _seed: true
}));

db.seances.insertMany(seances);

print("Emplois du temps : " + emploisDuTemps.length);
print("Séances : " + seances.length);

/****Bloc 8 — Absences, justificatifs, seuils et notifications*** */


const absences = [];

etudiants.forEach((etudiant, index) => {
  const seancesDuGroupe = seances.filter(
    seance => seance.groupeId.equals(etudiant.groupeId)
  );

  for (let j = 0; j < 2; j++) {
    const statut =
      (index + j) % 5 === 0
        ? "RETARD"
        : (index + j) % 3 === 0
          ? "ABSENT"
          : "PRESENT";

    absences.push({
      _id: newId(),
      etudiantId: etudiant._id,
      seanceId: seancesDuGroupe[j]._id,
      date: seancesDuGroupe[j].date,
      statut: statut,
      remarque: statut === "RETARD" ? "Arrivée tardive." : null,
      saisiPar: enseignants[(index + j) % enseignants.length].userId,
      dateSaisie: seancesDuGroupe[j].date,
      _seed: true
    });
  }
});

db.absences.insertMany(absences);

// Justificatifs associés à des absences réellement marquées ABSENT
const absencesAJustifier = absences
  .filter(absence => absence.statut === "ABSENT")
  .slice(0, 12);

const justificatifs = absencesAJustifier.map((absence, index) => ({
  _id: newId(),
  absenceId: absence._id,
  etudiantId: absence.etudiantId,
  fichier: "/uploads/justificatifs/test-" + (index + 1) + ".pdf",
  nomFichier: "justificatif-" + (index + 1) + ".pdf",
  typeFichier: "application/pdf",
  dateDepot: daysAgo(10),
  statut: index % 3 === 0 ? "EN_ATTENTE" : "ACCEPTE",
  motifRefus: null,
  traitePar: index % 3 === 0 ? null : utilisateursAdministration[1]._id,
  dateTraitement: index % 3 === 0 ? null : daysAgo(5),
  _seed: true
}));

db.justificatifs.insertMany(justificatifs);

// Seuils par groupe et par module
const seuils = [];

groupes.forEach(groupe => {
  modules.forEach(module => {
    seuils.push({
      _id: newId(),
      groupeId: groupe._id,
      moduleId: module._id,
      nombreAbsencesMax: 3,
      periode: "SEMESTRE",
      actif: true,
      dateModification: daysAgo(30),
      _seed: true
    });
  });
});

db.seuils.insertMany(seuils);

// Notifications de démonstration
const notifications = utilisateurs.map((utilisateur, index) => ({
  _id: newId(),
  utilisateurId: utilisateur._id,
  titre: "Notification de démonstration",
  message: "Ceci est une notification fictive pour tester l'application.",
  type: "INFORMATION",
  lu: index % 2 === 0,
  dateCreation: daysAgo(index % 10),
  _seed: true
}));

db.notifications.insertMany(notifications);

print("Absences : " + absences.length);
print("Justificatifs : " + justificatifs.length);
print("Seuils : " + seuils.length);
print("Notifications : " + notifications.length);

/**Bloc 9 — Conseil de discipline** */


const etudiantsConcernés = etudiants.slice(0, 4);

const signalements = etudiantsConcernés.map((etudiant, index) => ({
  _id: newId(),
  etudiantId: etudiant._id,
  signalePar: utilisateursEnseignants[index]._id,
  motif: [
    "Absences répétées",
    "Comportement perturbateur",
    "Non-respect du règlement",
    "Incident en classe"
  ][index],
  description: "Description fictive du signalement " + (index + 1),
  dateSignalement: daysAgo(20 - index),
  niveauGravite: ["MOYEN", "FAIBLE", "ELEVE", "MOYEN"][index],
  dossierId: null,
  _seed: true
}));

db.signalements.insertMany(signalements);

const dossiers = etudiantsConcernés.map((etudiant, index) => ({
  _id: newId(),
  etudiantId: etudiant._id,
  referenceDossier: "DISC-2026-" + String(index + 1).padStart(3, "0"),
  signalementIds: [signalements[index]._id],
  dateCreation: signalements[index].dateSignalement,
  statut: [
    "EN_COURS_INVESTIGATION",
    "CONVOQUE",
    "JUGE",
    "CLOTURE"
  ][index],
  responsableId: utilisateursAdministration[0]._id,
  observations: "Dossier fictif pour tester l'application.",
  dateCloture: index === 3 ? daysAgo(2) : null,
  _seed: true
}));

db.dossiers_disciplinaires.insertMany(dossiers);

// Relier chaque signalement à son dossier
signalements.forEach((signalement, index) => {
  db.signalements.updateOne(
    { _id: signalement._id },
    { $set: { dossierId: dossiers[index]._id } }
  );
});

const seancesConseil = [
  {
    _id: newId(),
    date: daysAhead(5),
    heureDebut: "09:00",
    heureFin: "11:00",
    salle: "Salle du conseil 1",
    ordreDuJour: "Examen des dossiers disciplinaires.",
    dossierIds: [dossiers[0]._id, dossiers[1]._id],
    presidentId: utilisateursAdministration[0]._id,
    statut: "PLANIFIEE",
    _seed: true
  },
  {
    _id: newId(),
    date: daysAhead(12),
    heureDebut: "14:00",
    heureFin: "16:00",
    salle: "Salle du conseil 1",
    ordreDuJour: "Suivi des dossiers et décisions.",
    dossierIds: [dossiers[2]._id, dossiers[3]._id],
    presidentId: utilisateursAdministration[0]._id,
    statut: "PLANIFIEE",
    _seed: true
  }
];

db.seances_conseil.insertMany(seancesConseil);

print("Signalements : " + signalements.length);
print("Dossiers disciplinaires : " + dossiers.length);
print("Séances du conseil : " + seancesConseil.length);

/****Bloc 10 — Participations, convocations et pièces jointes*** */


const membresConseil = [
  ...utilisateursEnseignants.slice(0, 4).map(u => u._id),
  utilisateursAdministration[0]._id,
  utilisateursAdministration[1]._id
];

const participations = [];

seancesConseil.forEach(seance => {
  membresConseil.forEach((membreId, index) => {
    participations.push({
      _id: newId(),
      seanceConseilId: seance._id,
      membreId: membreId,
      roleDansConseil: index === 0 ? "PRESIDENT" : "MEMBRE",
      presence: true,
      dateConfirmation: daysAgo(1),
      _seed: true
    });
  });
});

db.participations_conseil.insertMany(participations);

const convocations = [];

dossiers.forEach((dossier, index) => {
  convocations.push({
    _id: newId(),
    dossierId: dossier._id,
    destinataireId: utilisateursEtudiants[index]._id,
    typeDestinataire: "ETUDIANT",
    dateEnvoi: daysAgo(2),
    dateConvocation: daysAhead(5),
    lieu: "Salle du conseil 1",
    statut: "ENVOYEE",
    _seed: true
  });

  convocations.push({
    _id: newId(),
    dossierId: dossier._id,
    destinataireId: membresConseil[0],
    typeDestinataire: "MEMBRE_CONSEIL",
    dateEnvoi: daysAgo(2),
    dateConvocation: daysAhead(5),
    lieu: "Salle du conseil 1",
    statut: "ENVOYEE",
    _seed: true
  });
});

db.convocations.insertMany(convocations);

const piecesJointes = dossiers.map((dossier, index) => ({
  _id: newId(),
  dossierId: dossier._id,
  nomFichier: "piece-dossier-" + (index + 1) + ".pdf",
  cheminFichier: "/uploads/dossiers/test-" + (index + 1) + ".pdf",
  typeFichier: "application/pdf",
  tailleFichier: 120000 + index * 1000,
  ajoutePar: utilisateursEnseignants[index]._id,
  dateAjout: daysAgo(15 - index),
  _seed: true
}));

db.pieces_jointes.insertMany(piecesJointes);

print("Participations : " + participations.length);
print("Convocations : " + convocations.length);
print("Pièces jointes : " + piecesJointes.length);

/****Bloc 11 — Votes, décisions, sanctions, recours, archives et historique*** */


const votes = [];

dossiers.forEach((dossier, indexDossier) => {
  membresConseil.slice(0, 3).forEach((membreId, indexMembre) => {
    votes.push({
      _id: newId(),
      dossierId: dossier._id,
      seanceConseilId: seancesConseil[Math.floor(indexDossier / 2)]._id,
      membreId: membreId,
      choix: ["POUR", "CONTRE", "ABSTENTION"][(indexDossier + indexMembre) % 3],
      commentaire: "Vote fictif de démonstration.",
      dateVote: daysAgo(1),
      _seed: true
    });
  });
});

db.votes.insertMany(votes);

const decisions = dossiers.slice(2).map((dossier, index) => ({
  _id: newId(),
  dossierId: dossier._id,
  seanceConseilId: seancesConseil[1]._id,
  type: index === 0 ? "AVERTISSEMENT" : "BLAME",
  description: "Décision fictive pour tester le suivi disciplinaire.",
  dateDecision: daysAgo(3),
  valideePar: utilisateursAdministration[0]._id,
  statut: "VALIDEE",
  _seed: true
}));

db.decisions.insertMany(decisions);

const sanctions = [
  {
    _id: newId(),
    decisionId: decisions[0]._id,
    type: "AVERTISSEMENT",
    description: "Avertissement écrit de démonstration.",
    duree: "Sans durée",
    dateDebut: daysAgo(3),
    dateFin: null,
    statut: "EN_COURS",
    dateExecution: daysAgo(2),
    _seed: true
  },
  {
    _id: newId(),
    decisionId: decisions[1]._id,
    type: "BLAME",
    description: "Blâme fictif de démonstration.",
    duree: "1 mois",
    dateDebut: daysAgo(3),
    dateFin: daysAhead(27),
    statut: "EN_COURS",
    dateExecution: null,
    _seed: true
  }
];

db.sanctions.insertMany(sanctions);

db.recours.insertOne({
  _id: newId(),
  decisionId: decisions[0]._id,
  etudiantId: etudiantsConcernés[2]._id,
  motif: "Demande de réexamen fictive.",
  dateDepot: daysAgo(1),
  statut: "EN_ATTENTE",
  reponse: null,
  traitePar: null,
  dateTraitement: null,
  _seed: true
});

db.archives.insertOne({
  _id: newId(),
  dossierId: dossiers[3]._id,
  dateArchivage: daysAgo(1),
  archivePar: utilisateursAdministration[0]._id,
  emplacement: "Archives/2026/DISC-2026-004",
  motifArchivage: "Dossier clôturé.",
  _seed: true
});

const historiques = [];

dossiers.forEach((dossier, index) => {
  historiques.push({
    _id: newId(),
    dossierId: dossier._id,
    utilisateurId: utilisateursAdministration[0]._id,
    action: "CREATION_DOSSIER",
    ancienneValeur: null,
    nouvelleValeur: dossier.statut,
    dateAction: dossier.dateCreation,
    _seed: true
  });

  historiques.push({
    _id: newId(),
    dossierId: dossier._id,
    utilisateurId: utilisateursEnseignants[index]._id,
    action: "SIGNALEMENT_AJOUTE",
    ancienneValeur: null,
    nouvelleValeur: signalements[index].motif,
    dateAction: signalements[index].dateSignalement,
    _seed: true
  });
});

db.historiques_dossiers.insertMany(historiques);

print("Votes : " + votes.length);
print("Décisions : " + decisions.length);
print("Sanctions : " + sanctions.length);
print("Recours : 1");
print("Archives : 1");
print("Historiques : " + historiques.length);
print("Insertion des données de test terminée.");
