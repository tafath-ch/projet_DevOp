const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('../models/User');
const Etudiant = require('../models/Etudiant');
const Absence = require('../models/Absence');
const Notification = require('../models/Notification');
const Dossier = require('../models/Dossier');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');

const erreurServeur = (res, contexte, error) => {
    console.error(contexte, error);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

// Supprime le fichier envoye si la requete est finalement refusee
const supprimerFichier = (file) => {
    if (file) fs.unlink(path.join(UPLOAD_DIR, file.filename), () => {});
};

// --- Absences

const getAbsences = async (req, res) => {
    try {
        const absences = await Absence.find({ etudiant: req.user.id })
            .sort({ date: -1 });
        return res.json(absences);
    } catch (error) {
        return erreurServeur(res, 'Erreur getAbsences :', error);
    }
};

const submitJustification = async (req, res) => {
    try {
        const motif = (req.body.motif || '').trim();

        if (!mongoose.isValidObjectId(req.params.id)) {
            supprimerFichier(req.file);
            return res.status(400).json({ message: 'Identifiant invalide.' });
        }
        if (motif.length < 10) {
            supprimerFichier(req.file);
            return res.status(400).json({
                message: 'Le motif doit contenir au moins 10 caractères.'
            });
        }
        if (!req.file) {
            return res.status(400).json({
                message: 'Le justificatif est obligatoire.'
            });
        }

        const absence = await Absence.findOne({
            _id: req.params.id,
            etudiant: req.user.id
        });

        if (!absence) {
            supprimerFichier(req.file);
            return res.status(404).json({ message: 'Absence introuvable.' });
        }
        if (!['absent', 'retard'].includes(absence.statut)) {
            supprimerFichier(req.file);
            return res.status(409).json({
                message: 'Cette absence ne peut pas être justifiée.'
            });
        }
        if (absence.justificatif) {
            supprimerFichier(req.file);
            return res.status(409).json({
                message: 'Un justificatif a déjà été déposé.'
            });
        }

        absence.justificatif = { motif, fichier: req.file.filename };
        await absence.save();

        return res.status(201).json(absence);
    } catch (error) {
        supprimerFichier(req.file);
        return erreurServeur(res, 'Erreur submitJustification :', error);
    }
};

// --- Notifications

const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            destinataire: req.user.id
        }).sort({ createdAt: -1 });
        return res.json(notifications);
    } catch (error) {
        return erreurServeur(res, 'Erreur getNotifications :', error);
    }
};

// --- Conseil de discipline

const getDiscipline = async (req, res) => {
    try {
        const dossier = await Dossier.findOne({ etudiant: req.user.id })
            .sort({ createdAt: -1 });
        return res.json(dossier);
    } catch (error) {
        return erreurServeur(res, 'Erreur getDiscipline :', error);
    }
};

const submitAppeal = async (req, res) => {
    try {
        const texte = (req.body.texte || '').trim();

        if (texte.length < 20) {
            return res.status(400).json({
                message: 'Le recours doit contenir au moins 20 caractères.'
            });
        }

        const dossier = await Dossier.findOne({
            etudiant: req.user.id,
            statut: 'jugé'
        }).sort({ createdAt: -1 });

        if (!dossier) {
            return res.status(409).json({
                message: 'Aucune décision ne peut faire l\'objet d\'un recours.'
            });
        }
        if (dossier.recours && dossier.recours.texte) {
            return res.status(409).json({
                message: 'Un recours a déjà été déposé.'
            });
        }

        dossier.recours = { texte, date: new Date(), etat: 'déposé' };
        await dossier.save();

        return res.status(201).json(dossier);
    } catch (error) {
        return erreurServeur(res, 'Erreur submitAppeal :', error);
    }
};

// --- Profil

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const etudiant = await Etudiant.findOne({ user: req.user.id });

        return res.json({
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            matricule: etudiant ? etudiant.matricule : null,
            filiere: etudiant ? etudiant.filiere : null,
            niveau: etudiant ? etudiant.niveau : null,
            groupe: etudiant ? etudiant.groupe : null
        });
    } catch (error) {
        return erreurServeur(res, 'Erreur getProfile :', error);
    }
};

const updateProfile = async (req, res) => {
    try {
        const telephone = String(req.body.telephone || '').replace(/\s/g, '');

        if (!/^0[567][0-9]{8}$/.test(telephone)) {
            return res.status(400).json({
                message: 'Le numéro doit contenir 10 chiffres et commencer par 05, 06 ou 07.'
            });
        }

        await User.findByIdAndUpdate(req.user.id, { telephone });
        return res.json({ message: 'Profil mis à jour.' });
    } catch (error) {
        return erreurServeur(res, 'Erreur updateProfile :', error);
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: 'Veuillez remplir tous les champs.'
            });
        }
        if (newPassword.length < 8 || !/\d/.test(newPassword)) {
            return res.status(400).json({
                message: 'Minimum 8 caractères dont un chiffre.'
            });
        }

        const user = await User.findById(req.user.id)
            .select('+motDePasseHash');

        const valide = await bcrypt.compare(currentPassword, user.motDePasseHash);
        if (!valide) {
            return res.status(400).json({
                message: 'Mot de passe actuel incorrect.'
            });
        }

        user.motDePasseHash = await bcrypt.hash(newPassword, 12);
        await user.save();

        return res.json({ message: 'Mot de passe modifié.' });
    } catch (error) {
        return erreurServeur(res, 'Erreur changePassword :', error);
    }
};

module.exports = {
    getAbsences,
    submitJustification,
    getNotifications,
    getDiscipline,
    submitAppeal,
    getProfile,
    updateProfile,
    changePassword
};