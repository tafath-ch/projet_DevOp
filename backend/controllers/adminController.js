
const User = require('../models/User');

const ROLES_AUTORISES = [
    'ADMIN',
    'ENSEIGNANT',
    'ETUDIANT',
    'MEMBRE_CONSEIL',
    'PERSONNEL_ADMINISTRATIF',
    'RESPONSABLE_DEPARTEMENT'
];

// Consulter tous les utilisateurs
const getUsers = async (req, res) => {
    try {
        const utilisateurs = await User.find()
            .select('-motDePasseHash')
            .sort({ dateCreation: -1 });

        return res.status(200).json(utilisateurs);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Erreur lors de la récupération des utilisateurs.'
        });
    }
};

// Modifier les rôles d'un utilisateur
const updateUserRoles = async (req, res) => {
    try {
        const { roles } = req.body;

        if (
            !Array.isArray(roles) ||
            roles.length === 0 ||
            !roles.every(role => ROLES_AUTORISES.includes(role)) ||
            new Set(roles).size !== roles.length
        ) {
            return res.status(400).json({
                message: 'Liste de rôles invalide.'
            });
        }

        const utilisateur = await User.findById(req.params.id);

        if (!utilisateur) {
            return res.status(404).json({
                message: 'Utilisateur introuvable.'
            });
        }

        if (
            utilisateur.roles.includes('ADMIN') &&
            !roles.includes('ADMIN')
        ) {
            const nombreAdmins = await User.countDocuments({
                roles: 'ADMIN',
                actif: true
            });

            if (nombreAdmins <= 1) {
                return res.status(400).json({
                    message: 'Impossible de retirer le rôle du dernier administrateur actif.'
                });
            }
        }

        utilisateur.roles = roles;
        await utilisateur.save();

        return res.status(200).json({
            message: 'Rôles modifiés avec succès.',
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                email: utilisateur.email,
                roles: utilisateur.roles
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Erreur lors de la modification des rôles.'
        });
    }
};

// Activer ou désactiver un compte
const updateUserStatus = async (req, res) => {
    try {
        const { actif } = req.body;

        if (typeof actif !== 'boolean') {
            return res.status(400).json({
                message: 'Le statut doit être true ou false.'
            });
        }

        if (String(req.params.id) === String(req.user.id) && !actif) {
            return res.status(400).json({
                message: 'Vous ne pouvez pas désactiver votre propre compte.'
            });
        }

        const utilisateur = await User.findById(req.params.id);

        if (!utilisateur) {
            return res.status(404).json({
                message: 'Utilisateur introuvable.'
            });
        }

        if (utilisateur.roles.includes('ADMIN') && !actif) {
            const nombreAdmins = await User.countDocuments({
                roles: 'ADMIN',
                actif: true
            });

            if (nombreAdmins <= 1) {
                return res.status(400).json({
                    message: 'Impossible de désactiver le dernier administrateur actif.'
                });
            }
        }

        utilisateur.actif = actif;
        await utilisateur.save();

        return res.status(200).json({
            message: 'Statut du compte modifié avec succès.',
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                email: utilisateur.email,
                actif: utilisateur.actif
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message: 'Erreur lors de la modification du statut.'
        });
    }
};

module.exports = {
    getUsers,
    updateUserRoles,
    updateUserStatus
};
