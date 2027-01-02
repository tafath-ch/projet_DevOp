const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
    getGroupes,
    createGroupe,
    updateGroupe,
    deleteGroupe,
    getModules,
    createModule,
    updateModule,
    deleteModule,
    getEtudiants,
    createEtudiant,
    updateEtudiant,
    deleteEtudiant,
    getEnseignants,
    createEnseignant,
    getEmploisDuTemps,
    createEmploiDuTemps,
    updateEmploiDuTemps,
    deleteEmploiDuTemps,
   
} = require('../controllers/personnelController');
const justificatifs = require('../controllers/justificatifController');

router.use(protect, authorizeRoles('PERSONNEL_ADMINISTRATIF', 'ADMIN'));

// Justificatifs
router.get('/justificatifs', justificatifs.lister);
router.get('/justificatifs/:id/fichier', justificatifs.voirFichier);
router.put('/justificatifs/:id', justificatifs.traiter);

// Seuils
const seuils = require('../controllers/seuilController');
router.get('/seuils', seuils.lister);
router.put('/seuils', seuils.enregistrer);

// Absences
const absences = require('../controllers/absenceController');
router.get('/absences', absences.lister);
router.put('/absences/:id', absences.corriger);


// Tableau de bord
const dashboard = require('../controllers/dashboardController');
router.get('/dashboard', dashboard.statistiques);

// Alertes
const alertes = require('../controllers/alerteController');
router.get('/alertes', alertes.lister);
router.put('/alertes/:id', alertes.marquerLue);

// Groupes
router.get('/groupes', getGroupes);
router.post('/groupes', createGroupe);
router.put('/groupes/:id', updateGroupe);
router.delete('/groupes/:id', deleteGroupe);

// Modules
router.get('/modules', getModules);
router.post('/modules', createModule);
router.put('/modules/:id', updateModule);
router.delete('/modules/:id', deleteModule);

// Étudiants
router.get('/etudiants', getEtudiants);
router.post('/etudiants', createEtudiant);
router.put('/etudiants/:id', updateEtudiant);
router.delete('/etudiants/:id', deleteEtudiant);

// Enseignants
router.get('/enseignants', getEnseignants);
router.post('/enseignants', createEnseignant);

// Emplois du temps (modèle hebdomadaire réutilisé chaque semaine)
router.get('/emplois-du-temps', getEmploisDuTemps);
router.post('/emplois-du-temps', createEmploiDuTemps);
router.put('/emplois-du-temps/:id', updateEmploiDuTemps);
router.delete('/emplois-du-temps/:id', deleteEmploiDuTemps);

module.exports = router;
