
use("GestionAbsencesDiscipline");

const schemas = {
  utilisateurs: {
    required: ["nom", "prenom", "email", "motDePasseHash", "roles", "actif", "dateCreation"],
    properties: {
      nom: { bsonType: "string" },
      prenom: { bsonType: "string" },
      email: { bsonType: "string" },
      motDePasseHash: { bsonType: "string" },
      telephone: { bsonType: ["string", "null"] },
      roles: {
        bsonType: "array",
        items: {
          enum: ["ETUDIANT", "ENSEIGNANT", "PERSONNEL_ADMINISTRATIF",
                 "RESPONSABLE_DEPARTEMENT", "MEMBRE_CONSEIL", "ADMIN"]
        }
      },
      actif: { bsonType: "bool" },
      dateCreation: { bsonType: "date" },
      derniereConnexion: { bsonType: ["date", "null"] }
    }
  },

  etudiants: {
    required: ["userId", "matricule", "dateNaissance", "adresse", "niveau", "groupeId"],
    properties: {
      userId: { bsonType: "objectId" },
      matricule: { bsonType: "string" },
      dateNaissance: { bsonType: "date" },
      adresse: { bsonType: "string" },
      niveau: { bsonType: "string" },
      groupeId: { bsonType: "objectId" },
      dateInscription: { bsonType: "date" }
    }
  },

  enseignants: {
    required: ["userId", "matriculeEnseignant", "specialite", "grade", "departement"],
    properties: {
      userId: { bsonType: "objectId" },
      matriculeEnseignant: { bsonType: "string" },
      specialite: { bsonType: "string" },
      grade: { bsonType: "string" },
      departement: { bsonType: "string" },
      bureau: { bsonType: ["string", "null"] },
      dateRecrutement: { bsonType: "date" },
      statut: { enum: ["ACTIF", "INACTIF"] }
    }
  },

  personnels_administration: {
    required: ["userId", "matriculePersonnel", "fonction", "service"],
    properties: {
      userId: { bsonType: "objectId" },
      matriculePersonnel: { bsonType: "string" },
      fonction: { bsonType: "string" },
      service: { bsonType: "string" },
      departement: { bsonType: ["string", "null"] }
    }
  },

  groupes: {
    required: ["code", "nom", "niveau", "anneeUniversitaire"],
    properties: {
      code: { bsonType: "string" },
      nom: { bsonType: "string" },
      niveau: { bsonType: "string" },
      specialite: { bsonType: "string" },
      anneeUniversitaire: { bsonType: "string" },
      effectif: { bsonType: "int" }
    }
  },

  modules: {
    required: ["code", "nom", "coefficient", "volumeHoraire", "niveau", "semestre"],
    properties: {
      code: { bsonType: "string" },
      nom: { bsonType: "string" },
      description: { bsonType: "string" },
      coefficient: { bsonType: ["int", "double"] },
      volumeHoraire: { bsonType: ["int", "double"] },
      niveau: { bsonType: "string" },
      semestre: { bsonType: "string" }
    }
  },

  emplois_du_temps: {
    required: ["groupeId", "moduleId", "enseignantId", "jour", "heureDebut", "heureFin", "salle"],
    properties: {
      groupeId: { bsonType: "objectId" },
      moduleId: { bsonType: "objectId" },
      enseignantId: { bsonType: "objectId" },
      jour: { bsonType: "string" },
      heureDebut: { bsonType: "string" },
      heureFin: { bsonType: "string" },
      salle: { bsonType: "string" }
    }
  },

  seances: {
    required: ["emploiDuTempsId", "groupeId", "moduleId", "enseignantId", "date", "heureDebut", "heureFin", "salle", "statut"],
    properties: {
      emploiDuTempsId: { bsonType: "objectId" },
      groupeId: { bsonType: "objectId" },
      moduleId: { bsonType: "objectId" },
      enseignantId: { bsonType: "objectId" },
      date: { bsonType: "date" },
      heureDebut: { bsonType: "string" },
      heureFin: { bsonType: "string" },
      salle: { bsonType: "string" },
      statut: { enum: ["PLANIFIEE", "TERMINEE", "ANNULEE"] }
    }
  },

  absences: {
    required: ["etudiantId", "seanceId", "date", "statut", "saisiPar", "dateSaisie"],
    properties: {
      etudiantId: { bsonType: "objectId" },
      seanceId: { bsonType: "objectId" },
      date: { bsonType: "date" },
      statut: { enum: ["PRESENT", "ABSENT", "RETARD", "JUSTIFIE"] },
      remarque: { bsonType: ["string", "null"] },
      saisiPar: { bsonType: "objectId" },
      dateSaisie: { bsonType: "date" }
    }
  },

  justificatifs: {
    required: ["absenceId", "etudiantId", "fichier", "nomFichier", "typeFichier", "dateDepot", "statut"],
    properties: {
      absenceId: { bsonType: "objectId" },
      etudiantId: { bsonType: "objectId" },
      fichier: { bsonType: "string" },
      nomFichier: { bsonType: "string" },
      typeFichier: { bsonType: "string" },
      dateDepot: { bsonType: "date" },
      statut: { enum: ["EN_ATTENTE", "ACCEPTE", "REFUSE"] },
      motifRefus: { bsonType: ["string", "null"] },
      traitePar: { bsonType: ["objectId", "null"] },
      dateTraitement: { bsonType: ["date", "null"] }
    }
  },

  seuils: {
    required: ["groupeId", "moduleId", "nombreAbsencesMax", "periode", "actif"],
    properties: {
      groupeId: { bsonType: "objectId" },
      moduleId: { bsonType: "objectId" },
      nombreAbsencesMax: { bsonType: "int" },
      periode: { bsonType: "string" },
      actif: { bsonType: "bool" },
      dateModification: { bsonType: "date" }
    }
  },

  notifications: {
    required: ["utilisateurId", "titre", "message", "type", "lu", "dateCreation"],
    properties: {
      utilisateurId: { bsonType: "objectId" },
      titre: { bsonType: "string" },
      message: { bsonType: "string" },
      type: { bsonType: "string" },
      lu: { bsonType: "bool" },
      dateCreation: { bsonType: "date" }
    }
  },

  signalements: {
    required: ["etudiantId", "signalePar", "motif", "description", "dateSignalement", "niveauGravite"],
    properties: {
      etudiantId: { bsonType: "objectId" },
      signalePar: { bsonType: "objectId" },
      motif: { bsonType: "string" },
      description: { bsonType: "string" },
      dateSignalement: { bsonType: "date" },
      niveauGravite: { enum: ["FAIBLE", "MOYEN", "ELEVE", "CRITIQUE"] },
      dossierId: { bsonType: ["objectId", "null"] }
    }
  },

  dossiers_disciplinaires: {
    required: ["etudiantId", "referenceDossier", "signalementIds", "dateCreation", "statut", "responsableId"],
    properties: {
      etudiantId: { bsonType: "objectId" },
      referenceDossier: { bsonType: "string" },
      signalementIds: { bsonType: "array", items: { bsonType: "objectId" } },
      dateCreation: { bsonType: "date" },
      statut: { enum: ["SIGNALE", "EN_COURS_INVESTIGATION", "CONVOQUE", "JUGE", "CLOTURE"] },
      responsableId: { bsonType: "objectId" },
      observations: { bsonType: ["string", "null"] },
      dateCloture: { bsonType: ["date", "null"] }
    }
  },

  pieces_jointes: {
    required: ["dossierId", "nomFichier", "cheminFichier", "typeFichier", "ajoutePar", "dateAjout"],
    properties: {
      dossierId: { bsonType: "objectId" },
      nomFichier: { bsonType: "string" },
      cheminFichier: { bsonType: "string" },
      typeFichier: { bsonType: "string" },
      tailleFichier: { bsonType: ["int", "long", "double"] },
      ajoutePar: { bsonType: "objectId" },
      dateAjout: { bsonType: "date" }
    }
  },

  convocations: {
    required: ["dossierId", "destinataireId", "typeDestinataire", "dateEnvoi", "dateConvocation", "lieu", "statut"],
    properties: {
      dossierId: { bsonType: "objectId" },
      destinataireId: { bsonType: "objectId" },
      typeDestinataire: { bsonType: "string" },
      dateEnvoi: { bsonType: "date" },
      dateConvocation: { bsonType: "date" },
      lieu: { bsonType: "string" },
      statut: { bsonType: "string" }
    }
  },

  seances_conseil: {
    required: ["date", "heureDebut", "heureFin", "salle", "ordreDuJour", "dossierIds", "presidentId", "statut"],
    properties: {
      date: { bsonType: "date" },
      heureDebut: { bsonType: "string" },
      heureFin: { bsonType: "string" },
      salle: { bsonType: "string" },
      ordreDuJour: { bsonType: "string" },
      dossierIds: { bsonType: "array", items: { bsonType: "objectId" } },
      presidentId: { bsonType: "objectId" },
      statut: { bsonType: "string" }
    }
  },

  participations_conseil: {
    required: ["seanceConseilId", "membreId", "roleDansConseil", "presence"],
    properties: {
      seanceConseilId: { bsonType: "objectId" },
      membreId: { bsonType: "objectId" },
      roleDansConseil: { bsonType: "string" },
      presence: { bsonType: "bool" },
      dateConfirmation: { bsonType: ["date", "null"] }
    }
  },

  votes: {
    required: ["dossierId", "seanceConseilId", "membreId", "choix", "dateVote"],
    properties: {
      dossierId: { bsonType: "objectId" },
      seanceConseilId: { bsonType: "objectId" },
      membreId: { bsonType: "objectId" },
      choix: { enum: ["POUR", "CONTRE", "ABSTENTION"] },
      commentaire: { bsonType: ["string", "null"] },
      dateVote: { bsonType: "date" }
    }
  },

  decisions: {
    required: ["dossierId", "seanceConseilId", "type", "description", "dateDecision", "valideePar", "statut"],
    properties: {
      dossierId: { bsonType: "objectId" },
      seanceConseilId: { bsonType: "objectId" },
      type: { bsonType: "string" },
      description: { bsonType: "string" },
      dateDecision: { bsonType: "date" },
      valideePar: { bsonType: "objectId" },
      statut: { bsonType: "string" }
    }
  },

  sanctions: {
    required: ["decisionId", "type", "description", "duree", "statut"],
    properties: {
      decisionId: { bsonType: "objectId" },
      type: { bsonType: "string" },
      description: { bsonType: "string" },
      duree: { bsonType: ["int", "long", "double", "string"] },
      dateDebut: { bsonType: ["date", "null"] },
      dateFin: { bsonType: ["date", "null"] },
      statut: { bsonType: "string" },
      dateExecution: { bsonType: ["date", "null"] }
    }
  },

  recours: {
    required: ["decisionId", "etudiantId", "motif", "dateDepot", "statut"],
    properties: {
      decisionId: { bsonType: "objectId" },
      etudiantId: { bsonType: "objectId" },
      motif: { bsonType: "string" },
      dateDepot: { bsonType: "date" },
      statut: { bsonType: "string" },
      reponse: { bsonType: ["string", "null"] },
      traitePar: { bsonType: ["objectId", "null"] },
      dateTraitement: { bsonType: ["date", "null"] }
    }
  },

  archives: {
    required: ["dossierId", "dateArchivage", "archivePar", "emplacement"],
    properties: {
      dossierId: { bsonType: "objectId" },
      dateArchivage: { bsonType: "date" },
      archivePar: { bsonType: "objectId" },
      emplacement: { bsonType: "string" },
      motifArchivage: { bsonType: ["string", "null"] }
    }
  },

  historiques_dossiers: {
    required: ["dossierId", "utilisateurId", "action", "dateAction"],
    properties: {
      dossierId: { bsonType: "objectId" },
      utilisateurId: { bsonType: "objectId" },
      action: { bsonType: "string" },
      ancienneValeur: { bsonType: ["string", "null"] },
      nouvelleValeur: { bsonType: ["string", "null"] },
      dateAction: { bsonType: "date" }
    }
  }
};

for (const [collectionName, schema] of Object.entries(schemas)) {
  const result = db.runCommand({
    collMod: collectionName,
    validator: {
      $jsonSchema: {
        bsonType: "object",
        required: schema.required,
        properties: schema.properties
      }
    },
    validationLevel: "moderate",
    validationAction: "error"
  });

  if (result.ok === 1) {
    print("Validation configurée : " + collectionName);
  } else {
    print("Erreur sur " + collectionName + " : " + tojson(result));
  }
}

print("Configuration des validations terminée.");
