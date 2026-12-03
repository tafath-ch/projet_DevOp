
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const {
    getUsers,
    updateUserRoles,
    updateUserStatus
} = require('../controllers/adminController');

// Toutes les routes sont réservées aux administrateurs
router.use(protect, authorizeRoles('ADMIN'));

// Consulter les utilisateurs
router.get('/users', getUsers);

// Modifier les rôles
router.put('/users/:id/roles', updateUserRoles);

// Activer ou désactiver un compte
router.put('/users/:id/status', updateUserStatus);

module.exports = router;
