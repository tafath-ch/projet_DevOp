const Etudiant = require('../models/Etudiant');
const Absence = require('../models/Absence');
const Justificatif = require('../models/Justificatif');
const Seuil = require('../models/Seuil');
require('../models/Seance');

const SEUIL_DEFAUT = 3;

// Compte les étudiants qui ont atteint le seuil dans au moins un module
const compterAlertes = async () => {
    const seuils = await Seuil.find({ actif: true });
    const max = new Map(
        seuils.map((s) => [`${s.groupeId}_${s.moduleId}`, s.nombreAbsencesMax])
    );
    const absences = await Absence.find({ statut: 'ABSENT' })
        .populate('seanceId', 'groupeId moduleId');

    const compteurs = new Map();
    const enAlerte = new Set();
    for (const a of absences) {
        if (!a.seanceId) continue;
        const cle = `${a.seanceId.groupeId}_${a.seanceId.moduleId}`;
        const cleEtudiant = `${a.etudiantId}_${cle}`;
        const total = (compteurs.get(cleEtudiant) || 0) + 1;
        compteurs.set(cleEtudiant, total);
        if (total >= (max.get(cle) || SEUIL_DEFAUT)) {
            enAlerte.add(String(a.etudiantId));
        }
    }
    return enAlerte.size;
};

exports.statistiques = async (req, res) => {
    try {
        const [etudiants, absences, enAttente, alertes] = await Promise.all([
            Etudiant.countDocuments(),
            Absence.countDocuments({ statut: 'ABSENT' }),
            Justificatif.countDocuments({ statut: 'EN_ATTENTE' }),
            compterAlertes()
        ]);
        return res.json({ etudiants, absences, enAttente, alertes });
    } catch (error) {
        console.error('Erreur tableau de bord :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};