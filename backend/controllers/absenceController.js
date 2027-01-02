const Absence = require('../models/Absence');
require('../models/Etudiant');
require('../models/User');
require('../models/Seance');
require('../models/Groupe');
require('../models/Module');

// Lister les absences, retards et absences justifiées
exports.lister = async (req, res) => {
    try {
               const filtre = req.query.tous ? {} : { statut: { $ne: 'PRESENT' } };
               const absences = await Absence.find(filtre)
            .sort({ date: -1 })
            .populate({
                path: 'etudiantId',
                select: 'matricule userId',
                populate: { path: 'userId', select: 'nom prenom' }
            })
            .populate({
                path: 'seanceId',
                select: 'groupeId moduleId heureDebut heureFin',
                populate: [
                    { path: 'groupeId', select: 'nom' },
                    { path: 'moduleId', select: 'nom' }
                ]
            });
        return res.json(absences);
    } catch (error) {
        console.error('Erreur absences :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};