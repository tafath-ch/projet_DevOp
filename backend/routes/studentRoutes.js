const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const { uploadJustificatif } = require('../middleware/uploadMiddleware');
const { uploadPhoto } = require('../middleware/uploadPhotoMiddleware');
const { getPhoto, updatePhoto, deletePhoto } = require('../controllers/studentPhotoController');

const {
    getSummary,
    getAbsences,
    submitJustification,
    getNotifications,
    getDiscipline,
    submitAppeal,
    getProfile,
    updateProfile,
    changePassword
} = require('../controllers/studentController');

// Toutes les routes sont réservées aux étudiants connectés
router.use(protect, authorizeRoles('ETUDIANT'));

router.get('/summary', getSummary);

router.get('/absences', getAbsences);
router.post('/absences/:id/justification', uploadJustificatif, submitJustification);

router.get('/notifications', getNotifications);

router.get('/discipline', getDiscipline);
router.post('/discipline/appeal', submitAppeal);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/password', changePassword);

// Photo de profil
router.get('/profile/photo', getPhoto);
router.put('/profile/photo', uploadPhoto, updatePhoto);
router.delete('/profile/photo', deletePhoto);

module.exports = router;