 
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Accès refusé. Authentification requise.'
            });
        }

        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Vérifier que l'utilisateur existe et que son compte est actif
        const utilisateur = await User.findById(decoded.id);

        if (!utilisateur) {
            return res.status(401).json({
                message: 'Utilisateur introuvable.'
            });
        }

        if (!utilisateur.actif) {
            return res.status(403).json({
                message: 'Votre compte est désactivé.'
            });
        }

        // Informations de l'utilisateur authentifié
        req.user = {
            id: utilisateur._id.toString(),
            roles: utilisateur.roles
        };

        next();

    } catch (error) {
        if (error.name === 'JsonWebTokenError' ||
            error.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'Token invalide ou expiré.'
            });
        }

        console.error('Erreur authentification :', error);

        return res.status(500).json({
            message: 'Erreur interne du serveur.'
        });
    }
};

module.exports = protect;
