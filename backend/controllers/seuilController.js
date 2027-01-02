const mongoose = require('mongoose');
const Seuil = require('../models/Seuil');
require('../models/Groupe');
require('../models/Module');

const erreur = (res, error) => {
    console.error('Erreur seuils :', error);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

// 1. Lister les seuils avec le nom du groupe et du module
exports.lister = async (req, res) => {
    try {
        const seuils = await Seuil.find()
            .populate('groupeId', 'code nom')
            .populate('moduleId', 'code nom');
        return res.json(seuils);
    } catch (error) {
        return erreur(res, error);
    }
};

// 2. Créer un seuil, ou le modifier s'il existe déjà
exports.enregistrer = async (req, res) => {
    try {
        const { groupeId, moduleId } = req.body;
        const max = Number(req.body.nombreAbsencesMax);

        if (!mongoose.isValidObjectId(groupeId) || !mongoose.isValidObjectId(moduleId)) {
            return res.status(400).json({ message: 'Choisissez un groupe et un module.' });
        }
        if (!Number.isInteger(max) || max < 1) {
            return res.status(400).json({ message: 'Le seuil doit être un nombre entier supérieur à 0.' });
        }

        await Seuil.findOneAndUpdate(
            { groupeId, moduleId },
            {
                nombreAbsencesMax: max,
                periode: 'SEMESTRE',
                actif: true,
                dateModification: new Date()
            },
            { upsert: true }
        );
        return res.json({ message: 'Seuil enregistré.' });
    } catch (error) {
        return erreur(res, error);
    }
};