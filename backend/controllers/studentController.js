const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('../models/User');
const Etudiant = require('../models/Etudiant');
const Absence = require('../models/Absence');
const Justificatif = require('../models/Justificatif');
const Notification = require('../models/Notification');
const DossierDisciplinaire = require('../models/DossierDisciplinaire');
const Convocation = require('../models/Convocation');
const Decision = require('../models/Decision');
const Recours = require('../models/Recours');
// Enregistrés pour que populate() fonctionne
require('../models/Seance');
require('../models/Module');
require('../models/Enseignant');
require('../models/Groupe');

const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');
const { calculerSyntheseSeuils, pireStatut } = require('../services/seuil');

const STATUT_ABSENCE = {
    PRESENT: 'présent',
    ABSENT: 'absent',
    RETARD: 'retard',
    JUSTIFIE: 'justifié'
};
const ETAT_JUSTIFICATIF = {
    EN_ATTENTE: 'en attente',
    ACCEPTE: 'acceptée',
    REFUSE: 'refusée'
};
const STATUT_DOSSIER = {
    SIGNALE: 'signalé',
    EN_COURS_INVESTIGATION: 'instruit',
    CONVOQUE: 'convoqué',
    JUGE: 'jugé',
    CLOTURE: 'clos'
};

const jour = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);
const heure = (d) => new Date(d).toISOString().slice(11, 16);

const erreurServeur = (res, contexte, error) => {
    console.error(contexte, error);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

const supprimerFichier = (file) => {
    if (file) fs.unlink(path.join(UPLOAD_DIR, file.filename), () => {});
};

// Le token donne l'id de l'utilisateur ; la base référence l'étudiant (etudiants._id)
const getEtudiant = (userId) => Etudiant.findOne({ userId });

// --- Synthèse (tableau de bord)

const getSummary = async (req, res) => {
    try {
        const etudiant = await getEtudiant(req.user.id);
        const modules = etudiant ? await calculerSyntheseSeuils(etudiant) : [];

        const [justificatifsEnAttente, notificationsNonLues] = await Promise.all([
            etudiant
                ? Justificatif.countDocuments({ etudiantId: etudiant._id, statut: 'EN_ATTENTE' })
                : 0,
            Notification.countDocuments({ utilisateurId: req.user.id, lu: false })
        ]);

        const somme = (cle) => modules.reduce((total, m) => total + m[cle], 0);
        const nonJustifiees = somme('absencesNonJustifiees');
        const justifiees = somme('absencesJustifiees');
        const retards = somme('retards');

        return res.json({
            totaux: {
                absences: nonJustifiees + justifiees + retards,
                nonJustifiees,
                justifiees,
                retards
            },
            justificatifsEnAttente,
            notificationsNonLues,
            statutGlobal: pireStatut(modules.map((m) => m.statut)),
            modulesDepasses: modules.filter((m) => m.statut === 'DEPASSE').length,
            modulesEnAttention: modules.filter((m) => m.statut === 'ATTENTION').length,
            modules
        });
    } catch (error) {
        return erreurServeur(res, 'Erreur getSummary :', error);
    }
};

// --- Absences

const getAbsences = async (req, res) => {
    try {
        const etudiant = await getEtudiant(req.user.id);
        if (!etudiant) return res.json([]);

        const absences = await Absence.find({
            etudiantId: etudiant._id,
            statut: { $in: ['ABSENT', 'RETARD', 'JUSTIFIE'] }
        })
            .sort({ date: -1 })
            .populate({
                path: 'seanceId',
                populate: [
                    { path: 'moduleId', select: 'nom' },
                    { path: 'enseignantId', populate: { path: 'userId', select: 'nom' } }
                ]
            })
            .lean();

        const justificatifs = await Justificatif.find({
            absenceId: { $in: absences.map((a) => a._id) }
        }).sort({ dateDepot: 1 }).lean();

        // Le plus récent écrase les précédents
        const parAbsence = new Map();
        justificatifs.forEach((j) => parAbsence.set(String(j.absenceId), j));

        return res.json(absences.map((a) => {
            const seance = a.seanceId;
            const j = parAbsence.get(String(a._id));
            const user = seance && seance.enseignantId && seance.enseignantId.userId;
            return {
                id: a._id,
                date: jour(a.date),
                module: seance && seance.moduleId ? seance.moduleId.nom : '—',
                teacher: user ? 'Pr. ' + user.nom : '—',
                status: STATUT_ABSENCE[a.statut],
                justification: j
                    ? {
                        reason: j.motif,
                        fileName: j.nomFichier,
                        state: ETAT_JUSTIFICATIF[j.statut],
                        refusalReason: j.motifRefus
                    }
                    : null
            };
        }));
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

        const etudiant = await getEtudiant(req.user.id);
        const absence = etudiant && await Absence.findOne({
            _id: req.params.id,
            etudiantId: etudiant._id
        });

        if (!absence) {
            supprimerFichier(req.file);
            return res.status(404).json({ message: 'Absence introuvable.' });
        }
        if (!['ABSENT', 'RETARD'].includes(absence.statut)) {
            supprimerFichier(req.file);
            return res.status(409).json({
                message: 'Cette absence ne peut pas être justifiée.'
            });
        }

        const existant = await Justificatif.findOne({
            absenceId: absence._id,
            statut: { $ne: 'REFUSE' }
        });
        if (existant) {
            supprimerFichier(req.file);
            return res.status(409).json({
                message: 'Un justificatif a déjà été déposé.'
            });
        }

        await Justificatif.create({
            absenceId: absence._id,
            etudiantId: etudiant._id,
            motif,
            fichier: req.file.filename,
            nomFichier: req.file.originalname,
            typeFichier: req.file.mimetype
        });

        return res.status(201).json({ message: 'Justificatif déposé.' });
    } catch (error) {
        supprimerFichier(req.file);
        return erreurServeur(res, 'Erreur submitJustification :', error);
    }
};

// --- Notifications

const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            utilisateurId: req.user.id
        }).sort({ dateCreation: -1 }).lean();

        return res.json(notifications.map((n) => ({
            id: n._id,
            date: jour(n.dateCreation),
            type: String(n.type).toUpperCase() === 'ALERTE' ? 'alerte' : 'info',
            titre: n.titre,
            message: n.message,
            lu: n.lu
        })));
    } catch (error) {
        return erreurServeur(res, 'Erreur getNotifications :', error);
    }
};

// --- Conseil de discipline

const getDiscipline = async (req, res) => {
    try {
        const vide = { dossier: null, convocation: null, decision: null, appeal: null };

        const etudiant = await getEtudiant(req.user.id);
        if (!etudiant) return res.json(vide);

        const dossier = await DossierDisciplinaire.findOne({
            etudiantId: etudiant._id
        }).sort({ dateCreation: -1 }).lean();
        if (!dossier) return res.json(vide);

        const convocation = await Convocation.findOne({
            dossierId: dossier._id,
            typeDestinataire: 'ETUDIANT'
        }).sort({ dateEnvoi: -1 }).lean();

        const decision = await Decision.findOne({
            dossierId: dossier._id
        }).sort({ dateDecision: -1 }).lean();

        const recours = decision
            ? await Recours.findOne({ decisionId: decision._id }).lean()
            : null;

        return res.json({
            dossier: { status: STATUT_DOSSIER[dossier.statut] },
            convocation: convocation
                ? {
                    date: jour(convocation.dateConvocation),
                    time: heure(convocation.dateConvocation),
                    room: convocation.lieu,
                    reason: dossier.observations
                }
                : null,
            decision: decision
                ? { text: decision.description, type: decision.type }
                : null,
            appeal: recours
                ? {
                    text: recours.motif,
                    date: jour(recours.dateDepot),
                    state: recours.statut === 'DEPOSE' ? 'déposé' : recours.statut.toLowerCase()
                }
                : null
        });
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

        const etudiant = await getEtudiant(req.user.id);
        const dossier = etudiant && await DossierDisciplinaire.findOne({
            etudiantId: etudiant._id,
            statut: 'JUGE'
        }).sort({ dateCreation: -1 });

        const decision = dossier && await Decision.findOne({
            dossierId: dossier._id
        }).sort({ dateDecision: -1 });

        if (!decision) {
            return res.status(409).json({
                message: 'Aucune décision ne peut faire l\'objet d\'un recours.'
            });
        }
        if (await Recours.findOne({ decisionId: decision._id })) {
            return res.status(409).json({
                message: 'Un recours a déjà été déposé.'
            });
        }

        await Recours.create({
            decisionId: decision._id,
            etudiantId: etudiant._id,
            motif: texte,
            statut: 'DEPOSE'
        });

        return res.status(201).json({ message: 'Recours déposé.' });
    } catch (error) {
        return erreurServeur(res, 'Erreur submitAppeal :', error);
    }
};

// --- Profil

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        const etudiant = await Etudiant.findOne({ userId: req.user.id })
            .populate('groupeId');
        const groupe = etudiant && etudiant.groupeId;

        return res.json({
            nom: user.nom,
            prenom: user.prenom,
            email: user.email,
            telephone: user.telephone,
            matricule: etudiant ? etudiant.matricule : null,
            filiere: groupe ? groupe.specialite : null,
            niveau: etudiant ? etudiant.niveau : null,
            groupe: groupe ? groupe.nom : null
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

        const user = await User.findById(req.user.id).select('+motDePasseHash');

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
    getSummary,
    getAbsences,
    submitJustification,
    getNotifications,
    getDiscipline,
    submitAppeal,
    getProfile,
    updateProfile,
    changePassword
};