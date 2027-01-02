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
// Corriger le statut d'une absence
exports.corriger = async (req, res) => {
    try {
        const { statut } = req.body;
        const valides = ['PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE'];

        if (!/^[0-9a-f]{24}$/i.test(req.params.id) || !valides.includes(statut)) {
            return res.status(400).json({ message: 'Demande invalide.' });
        }

        const absence = await Absence.findByIdAndUpdate(req.params.id, {
            statut,
            remarque: 'Corrigé par l’administration le ' + new Date().toLocaleDateString('fr-FR')
        });
        if (!absence) {
            return res.status(404).json({ message: 'Absence introuvable.' });
        }
        return res.json({ message: 'Absence corrigée.' });
    } catch (error) {
        console.error('Erreur correction absence :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};