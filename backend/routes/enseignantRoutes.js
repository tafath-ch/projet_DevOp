const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { uploadPiecesJointes } = require('../middleware/uploadMiddleware');
const {
    getProfil,
    changerMotDePasse,
    getEmploisDuTemps,
    getSeances,
    creerSeance,
    updateStatutSeance,
    getEtudiantsSeance,
    saisirAbsences,
    getStatistiques,
    exporterStatistiquesCsv,
    exporterStatistiquesPdf,
    getEtudiantsEnseignant,
    getNotifications,
    marquerNotificationLue,
    marquerToutesNotificationsLues,
    getSignalements,
    creerSignalement
} = require('../controllers/enseignantController');

router.use(protect, authorizeRoles('ENSEIGNANT'));

router.get('/profil', getProfil);
router.put('/profil/mot-de-passe', changerMotDePasse);
router.get('/emplois-du-temps', getEmploisDuTemps);
router.get('/seances', getSeances);
router.post('/seances', creerSeance);
router.patch('/seances/:seanceId/statut', updateStatutSeance);
router.get('/seances/:seanceId/etudiants', getEtudiantsSeance);
router.post('/seances/:seanceId/absences', saisirAbsences);
router.get('/statistiques', getStatistiques);
router.get('/statistiques/export', exporterStatistiquesCsv);
router.get('/statistiques/export-pdf', exporterStatistiquesPdf);
router.get('/etudiants', getEtudiantsEnseignant);
router.get('/notifications', getNotifications);
router.patch('/notifications/lire-tout', marquerToutesNotificationsLues);
router.patch('/notifications/:notificationId/lire', marquerNotificationLue);
router.get('/signalements', getSignalements);
router.post('/signalements', uploadPiecesJointes, creerSignalement);

module.exports = router;
