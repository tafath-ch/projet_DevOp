const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
    getProfil,
    getEmploisDuTemps,
    getSeances,
    creerSeance,
    getEtudiantsSeance,
    saisirAbsences,
    getStatistiques,
    exporterStatistiquesCsv,
    getEtudiantsEnseignant,
    getSignalements,
    creerSignalement
} = require('../controllers/enseignantController');

router.use(protect, authorizeRoles('ENSEIGNANT'));

router.get('/profil', getProfil);
router.get('/emplois-du-temps', getEmploisDuTemps);
router.get('/seances', getSeances);
router.post('/seances', creerSeance);
router.get('/seances/:seanceId/etudiants', getEtudiantsSeance);
router.post('/seances/:seanceId/absences', saisirAbsences);
router.get('/statistiques', getStatistiques);
router.get('/statistiques/export', exporterStatistiquesCsv);
router.get('/etudiants', getEtudiantsEnseignant);
router.get('/signalements', getSignalements);
router.post('/signalements', creerSignalement);

module.exports = router;
