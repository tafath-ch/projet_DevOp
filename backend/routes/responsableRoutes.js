const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const {
    getVueGlobale,
    getStatistiquesGlobales,
    exporterStatistiquesCsv,
    exporterStatistiquesPdf,
    getReferentiels,
    getEmploisDuTemps,
    getVueDiscipline,
    getNotifications,
    marquerNotificationLue
} = require('../controllers/responsableController');

router.use(protect, authorizeRoles('RESPONSABLE_DEPARTEMENT', 'ADMIN'));

router.get('/vue-globale', getVueGlobale);
router.get('/statistiques', getStatistiquesGlobales);
router.get('/statistiques/export-csv', exporterStatistiquesCsv);
router.get('/statistiques/export-pdf', exporterStatistiquesPdf);
router.get('/referentiels', getReferentiels);
router.get('/emplois-du-temps', getEmploisDuTemps);
router.get('/discipline', getVueDiscipline);
router.get('/notifications', getNotifications);
router.patch('/notifications/:notificationId/lire', marquerNotificationLue);

module.exports = router;
