const mongoose = require('mongoose');
const Notification = require('../models/Notification');

const erreur = (res, error) => {
    console.error('Erreur alertes :', error);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

// 1. Lister mes alertes (celles de la personne connectée)
exports.lister = async (req, res) => {
    try {
        const alertes = await Notification.find({ utilisateurId: req.user.id })
            .sort({ dateCreation: -1 })
            .limit(50);
        return res.json(alertes);
    } catch (error) {
        return erreur(res, error);
    }
};

// 2. Marquer une alerte comme lue
exports.marquerLue = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: 'Identifiant invalide.' });
        }
        const alerte = await Notification.findOneAndUpdate(
            { _id: req.params.id, utilisateurId: req.user.id },
            { lu: true }
        );
        if (!alerte) {
            return res.status(404).json({ message: 'Alerte introuvable.' });
        }
        return res.json({ message: 'Alerte lue.' });
    } catch (error) {
        return erreur(res, error);
    }
};