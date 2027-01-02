const path = require('path');
const mongoose = require('mongoose');
const Justificatif = require('../models/Justificatif');
const Absence = require('../models/Absence');
const Etudiant = require('../models/Etudiant');
const Notification = require('../models/Notification');
require('../models/User');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');

const erreur = (res, error) => {
    console.error('Erreur justificatifs :', error);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

// 1. Lister les demandes
exports.lister = async (req, res) => {
    try {
        const liste = await Justificatif.find()
            .sort({ dateDepot: -1 })
            .populate('absenceId', 'date statut')
            .populate({
                path: 'etudiantId',
                select: 'matricule userId',
                populate: { path: 'userId', select: 'nom prenom' }
            });
        return res.json(liste);
    } catch (error) {
        return erreur(res, error);
    }
};

// 2. Envoyer le fichier joint
exports.voirFichier = async (req, res) => {
    try {
        const justificatif = mongoose.isValidObjectId(req.params.id)
            && await Justificatif.findById(req.params.id);
        if (!justificatif) {
            return res.status(404).json({ message: 'Justificatif introuvable.' });
        }
        const chemin = path.resolve(UPLOAD_DIR, path.basename(justificatif.fichier));
        res.type(justificatif.typeFichier);
        return res.sendFile(chemin, (err) => {
            if (err && !res.headersSent) {
                res.status(404).json({ message: 'Fichier introuvable sur le serveur.' });
            }
        });
    } catch (error) {
        return erreur(res, error);
    }
};

// 3. Accepter ou refuser
exports.traiter = async (req, res) => {
    try {
        const { decision } = req.body;
        const motifRefus = String(req.body.motifRefus || '').trim();

        if (!mongoose.isValidObjectId(req.params.id)
            || !['ACCEPTE', 'REFUSE'].includes(decision)) {
            return res.status(400).json({ message: 'Demande invalide.' });
        }
        if (decision === 'REFUSE' && !motifRefus) {
            return res.status(400).json({ message: 'Le motif du refus est obligatoire.' });
        }

        // Une demande ne peut être traitée qu'une seule fois
        const justificatif = await Justificatif.findOneAndUpdate(
            { _id: req.params.id, statut: 'EN_ATTENTE' },
            {
                statut: decision,
                motifRefus: decision === 'REFUSE' ? motifRefus : null,
                traitePar: req.user.id,
                dateTraitement: new Date()
            },
            { returnDocument: 'after' }
        );
        if (!justificatif) {
            return res.status(409).json({ message: 'Demande introuvable ou déjà traitée.' });
        }

        if (decision === 'ACCEPTE') {
            await Absence.findByIdAndUpdate(justificatif.absenceId, { statut: 'JUSTIFIE' });
        }

        const etudiant = await Etudiant.findById(justificatif.etudiantId);
        if (etudiant) {
            await Notification.create({
                utilisateurId: etudiant.userId,
                titre: decision === 'ACCEPTE' ? 'Justificatif accepté' : 'Justificatif refusé',
                message: decision === 'ACCEPTE'
                    ? 'Votre justificatif a été accepté.'
                    : 'Votre justificatif a été refusé : ' + motifRefus
            });
        }

        return res.json({ message: 'Demande traitée.' });
    } catch (error) {
        return erreur(res, error);
    }
};