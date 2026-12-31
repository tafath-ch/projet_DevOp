const bcrypt = require('bcryptjs');
const Groupe = require('../models/Groupe');
const Module = require('../models/Module');
const Etudiant = require('../models/Etudiant');
const Enseignant = require('../models/Enseignant');
const EmploiDuTemps = require('../models/EmploiDuTemps');
const User = require('../models/User');

const timeToMinutes = (hhmm) => {
    const match = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || '').trim());
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
};

const plagesSeChevauchent = (debutA, finA, debutB, finB) => {
    const a1 = timeToMinutes(debutA);
    const a2 = timeToMinutes(finA);
    const b1 = timeToMinutes(debutB);
    const b2 = timeToMinutes(finB);
    if (a1 === null || a2 === null || b1 === null || b2 === null) return false;
    return a1 < b2 && b1 < a2;
};

const detecterConflitCreneau = async ({ jour, heureDebut, heureFin, salle, groupeId, enseignantId, excludeId = null }) => {
    const query = { jour };
    if (excludeId) query._id = { $ne: excludeId };

    const existants = await EmploiDuTemps.find(query)
        .populate('groupeId', 'code nom')
        .populate('moduleId', 'code nom')
        .populate({
            path: 'enseignantId',
            populate: { path: 'userId', select: 'nom prenom' }
        });

    for (const item of existants) {
        if (!plagesSeChevauchent(heureDebut, heureFin, item.heureDebut, item.heureFin)) {
            continue;
        }
        if (String(item.salle).trim().toLowerCase() === String(salle).trim().toLowerCase()) {
            return `Conflit de salle : la salle ${salle} est déjà occupée (${item.jour} ${item.heureDebut}-${item.heureFin}).`;
        }
        if (String(item.groupeId?._id || item.groupeId) === String(groupeId)) {
            return `Conflit de groupe : le groupe ${item.groupeId?.code || ''} a déjà un cours (${item.jour} ${item.heureDebut}-${item.heureFin}).`;
        }
        if (String(item.enseignantId?._id || item.enseignantId) === String(enseignantId)) {
            const nomProf = item.enseignantId?.userId
                ? `${item.enseignantId.userId.prenom} ${item.enseignantId.userId.nom}`
                : 'Cet enseignant';
            return `Conflit d'enseignant : ${nomProf} assure déjà un cours (${item.jour} ${item.heureDebut}-${item.heureFin}).`;
        }
    }
    return null;
};

// ===================== GROUPES =====================
exports.getGroupes = async (req, res) => {
    try {
        const groupes = await Groupe.find().sort({ niveau: 1, code: 1 });
        return res.status(200).json(groupes);
    } catch (error) {
        console.error('Erreur getGroupes :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.createGroupe = async (req, res) => {
    try {
        const { code, nom, niveau, specialite = null, anneeUniversitaire, effectif = 0 } = req.body;
        if (!code || !nom || !niveau || !anneeUniversitaire) {
            return res.status(400).json({ message: 'code, nom, niveau et anneeUniversitaire sont obligatoires.' });
        }
        const groupe = await Groupe.create({ code, nom, niveau, specialite, anneeUniversitaire, effectif: Number(effectif) || 0 });
        return res.status(201).json(groupe);
    } catch (error) {
        console.error('Erreur createGroupe :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.updateGroupe = async (req, res) => {
    try {
        const { code, nom, niveau, specialite, anneeUniversitaire, effectif } = req.body;
        const groupe = await Groupe.findByIdAndUpdate(
            req.params.id,
            { code, nom, niveau, specialite, anneeUniversitaire, effectif: Number(effectif) || 0 },
            { new: true, runValidators: true }
        );
        if (!groupe) return res.status(404).json({ message: 'Groupe introuvable.' });
        return res.status(200).json(groupe);
    } catch (error) {
        console.error('Erreur updateGroupe :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.deleteGroupe = async (req, res) => {
    try {
        const groupe = await Groupe.findByIdAndDelete(req.params.id);
        if (!groupe) return res.status(404).json({ message: 'Groupe introuvable.' });
        return res.status(200).json({ message: 'Groupe supprimé.' });
    } catch (error) {
        console.error('Erreur deleteGroupe :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// ===================== MODULES =====================
exports.getModules = async (req, res) => {
    try {
        const modules = await Module.find().sort({ niveau: 1, semestre: 1, code: 1 });
        return res.status(200).json(modules);
    } catch (error) {
        console.error('Erreur getModules :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.createModule = async (req, res) => {
    try {
        const { code, nom, description = null, coefficient, volumeHoraire, niveau, semestre } = req.body;
        if (!code || !nom || !coefficient || !volumeHoraire || !niveau || !semestre) {
            return res.status(400).json({ message: 'Tous les champs obligatoires du module doivent être renseignés.' });
        }
        const mod = await Module.create({
            code,
            nom,
            description,
            coefficient: Number(coefficient),
            volumeHoraire: Number(volumeHoraire),
            niveau,
            semestre
        });
        return res.status(201).json(mod);
    } catch (error) {
        console.error('Erreur createModule :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.updateModule = async (req, res) => {
    try {
        const { code, nom, description, coefficient, volumeHoraire, niveau, semestre } = req.body;
        const mod = await Module.findByIdAndUpdate(
            req.params.id,
            {
                code,
                nom,
                description,
                coefficient: Number(coefficient),
                volumeHoraire: Number(volumeHoraire),
                niveau,
                semestre
            },
            { new: true, runValidators: true }
        );
        if (!mod) return res.status(404).json({ message: 'Module introuvable.' });
        return res.status(200).json(mod);
    } catch (error) {
        console.error('Erreur updateModule :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.deleteModule = async (req, res) => {
    try {
        const mod = await Module.findByIdAndDelete(req.params.id);
        if (!mod) return res.status(404).json({ message: 'Module introuvable.' });
        return res.status(200).json({ message: 'Module supprimé.' });
    } catch (error) {
        console.error('Erreur deleteModule :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// ===================== ÉTUDIANTS =====================
exports.getEtudiants = async (req, res) => {
    try {
        const filter = req.query.groupeId ? { groupeId: req.query.groupeId } : {};
        const etudiants = await Etudiant.find(filter)
            .populate('userId', 'nom prenom email telephone actif')
            .populate('groupeId', 'code nom niveau')
            .sort({ matricule: 1 });
        return res.status(200).json(etudiants);
    } catch (error) {
        console.error('Erreur getEtudiants :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.createEtudiant = async (req, res) => {
    try {
        const {
            nom,
            prenom,
            email,
            motDePasse = 'Etudiant@2026',
            telephone = null,
            matricule,
            dateNaissance,
            adresse,
            niveau,
            groupeId
        } = req.body;

        if (!nom || !prenom || !email || !matricule || !dateNaissance || !adresse || !niveau || !groupeId) {
            return res.status(400).json({
                message: 'nom, prenom, email, matricule, dateNaissance, adresse, niveau et groupeId sont obligatoires.'
            });
        }

        const emailNorm = String(email).trim().toLowerCase();
        const existingUser = await User.findOne({ email: emailNorm });
        if (existingUser) {
            return res.status(409).json({ message: 'Un compte utilisateur avec cet email existe déjà.' });
        }

        const groupe = await Groupe.findById(groupeId);
        if (!groupe) {
            return res.status(404).json({ message: 'Groupe introuvable.' });
        }

        const motDePasseHash = await bcrypt.hash(String(motDePasse), 10);
        const user = await User.create({
            nom: nom.trim(),
            prenom: prenom.trim(),
            email: emailNorm,
            motDePasseHash,
            telephone,
            roles: ['ETUDIANT'],
            actif: true
        });

        const etudiant = await Etudiant.create({
            userId: user._id,
            matricule: matricule.trim(),
            dateNaissance: new Date(dateNaissance),
            adresse: adresse.trim(),
            niveau: groupe.niveau || niveau.trim(),
            groupeId: groupe._id
        });

        const populated = await Etudiant.findById(etudiant._id)
            .populate('userId', 'nom prenom email telephone actif')
            .populate('groupeId', 'code nom niveau');

        return res.status(201).json(populated);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Matricule ou email déjà existant.' });
        }
        console.error('Erreur createEtudiant :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.updateEtudiant = async (req, res) => {
    try {
        const { nom, prenom, matricule, dateNaissance, adresse, niveau, groupeId } = req.body;
        const etudiant = await Etudiant.findById(req.params.id);
        if (!etudiant) return res.status(404).json({ message: 'Étudiant introuvable.' });

        if (matricule) etudiant.matricule = matricule.trim();
        if (dateNaissance) etudiant.dateNaissance = new Date(dateNaissance);
        if (adresse) etudiant.adresse = adresse.trim();
        if (groupeId) {
            const groupe = await Groupe.findById(groupeId);
            if (!groupe) return res.status(404).json({ message: 'Groupe introuvable.' });
            etudiant.groupeId = groupe._id;
            etudiant.niveau = groupe.niveau || etudiant.niveau;
        } else if (niveau) {
            etudiant.niveau = niveau.trim();
        }
        await etudiant.save();

        if (nom || prenom) {
            await User.findByIdAndUpdate(etudiant.userId, {
                ...(nom ? { nom: nom.trim() } : {}),
                ...(prenom ? { prenom: prenom.trim() } : {})
            });
        }

        const populated = await Etudiant.findById(etudiant._id)
            .populate('userId', 'nom prenom email telephone actif')
            .populate('groupeId', 'code nom niveau');

        return res.status(200).json(populated);
    } catch (error) {
        console.error('Erreur updateEtudiant :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.deleteEtudiant = async (req, res) => {
    try {
        const etudiant = await Etudiant.findByIdAndDelete(req.params.id);
        if (!etudiant) return res.status(404).json({ message: 'Étudiant introuvable.' });
        return res.status(200).json({ message: 'Étudiant supprimé de la liste.' });
    } catch (error) {
        console.error('Erreur deleteEtudiant :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// ===================== ENSEIGNANTS =====================
exports.getEnseignants = async (req, res) => {
    try {
        const enseignants = await Enseignant.find()
            .populate('userId', 'nom prenom email telephone actif')
            .sort({ matriculeEnseignant: 1 });
        return res.status(200).json(enseignants);
    } catch (error) {
        console.error('Erreur getEnseignants :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.createEnseignant = async (req, res) => {
    try {
        const {
            nom,
            prenom,
            email,
            motDePasse = 'Enseignant@2026',
            telephone = null,
            matriculeEnseignant,
            specialite,
            grade,
            departement,
            bureau = null
        } = req.body;

        if (!nom || !prenom || !email || !matriculeEnseignant || !specialite || !grade || !departement) {
            return res.status(400).json({
                message: 'nom, prenom, email, matriculeEnseignant, specialite, grade et departement sont obligatoires.'
            });
        }

        const emailNorm = String(email).trim().toLowerCase();
        const existingUser = await User.findOne({ email: emailNorm });
        if (existingUser) {
            return res.status(409).json({ message: 'Un compte utilisateur avec cet email existe déjà.' });
        }

        const motDePasseHash = await bcrypt.hash(String(motDePasse), 10);
        const user = await User.create({
            nom: nom.trim(),
            prenom: prenom.trim(),
            email: emailNorm,
            motDePasseHash,
            telephone,
            roles: ['ENSEIGNANT'],
            actif: true
        });

        const enseignant = await Enseignant.create({
            userId: user._id,
            matriculeEnseignant: matriculeEnseignant.trim(),
            specialite: specialite.trim(),
            grade: grade.trim(),
            departement: departement.trim(),
            bureau
        });

        const populated = await Enseignant.findById(enseignant._id)
            .populate('userId', 'nom prenom email telephone actif');

        return res.status(201).json(populated);
    } catch (error) {
        console.error('Erreur createEnseignant :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// ===================== EMPLOIS DU TEMPS =====================
exports.getEmploisDuTemps = async (req, res) => {
    try {
        const filter = {};
        if (req.query.groupeId) filter.groupeId = req.query.groupeId;
        if (req.query.enseignantId) filter.enseignantId = req.query.enseignantId;

        const emplois = await EmploiDuTemps.find(filter)
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom semestre')
            .populate({
                path: 'enseignantId',
                populate: { path: 'userId', select: 'nom prenom email' }
            })
            .sort({ jour: 1, heureDebut: 1 });

        return res.status(200).json(emplois);
    } catch (error) {
        console.error('Erreur getEmploisDuTemps personnel :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.createEmploiDuTemps = async (req, res) => {
    try {
        const { groupeId, moduleId, enseignantId, jour, heureDebut, heureFin, salle } = req.body;
        if (!groupeId || !moduleId || !enseignantId || !jour || !heureDebut || !heureFin || !salle) {
            return res.status(400).json({
                message: 'groupeId, moduleId, enseignantId, jour, heureDebut, heureFin et salle sont obligatoires.'
            });
        }

        const minDebut = timeToMinutes(heureDebut);
        const minFin = timeToMinutes(heureFin);
        if (minDebut === null || minFin === null || minDebut >= minFin) {
            return res.status(400).json({ message: 'Plage horaire invalide (heureDebut doit être avant heureFin).' });
        }

        const conflit = await detecterConflitCreneau({ jour, heureDebut, heureFin, salle, groupeId, enseignantId });
        if (conflit) {
            return res.status(409).json({ message: conflit });
        }

        const emploi = await EmploiDuTemps.create({ groupeId, moduleId, enseignantId, jour, heureDebut, heureFin, salle });
        const populated = await EmploiDuTemps.findById(emploi._id)
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom semestre')
            .populate({
                path: 'enseignantId',
                populate: { path: 'userId', select: 'nom prenom email' }
            });

        return res.status(201).json(populated);
    } catch (error) {
        console.error('Erreur createEmploiDuTemps :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.updateEmploiDuTemps = async (req, res) => {
    try {
        const { groupeId, moduleId, enseignantId, jour, heureDebut, heureFin, salle } = req.body;
        if (!groupeId || !moduleId || !enseignantId || !jour || !heureDebut || !heureFin || !salle) {
            return res.status(400).json({
                message: 'Tous les champs du créneau sont obligatoires.'
            });
        }

        const minDebut = timeToMinutes(heureDebut);
        const minFin = timeToMinutes(heureFin);
        if (minDebut === null || minFin === null || minDebut >= minFin) {
            return res.status(400).json({ message: 'Plage horaire invalide (heureDebut doit être avant heureFin).' });
        }

        const conflit = await detecterConflitCreneau({
            jour,
            heureDebut,
            heureFin,
            salle,
            groupeId,
            enseignantId,
            excludeId: req.params.id
        });
        if (conflit) {
            return res.status(409).json({ message: conflit });
        }

        const emploi = await EmploiDuTemps.findByIdAndUpdate(
            req.params.id,
            { groupeId, moduleId, enseignantId, jour, heureDebut, heureFin, salle },
            { new: true, runValidators: true }
        )
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom semestre')
            .populate({
                path: 'enseignantId',
                populate: { path: 'userId', select: 'nom prenom email' }
            });

        if (!emploi) return res.status(404).json({ message: 'Créneau introuvable.' });
        return res.status(200).json(emploi);
    } catch (error) {
        console.error('Erreur updateEmploiDuTemps :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

exports.deleteEmploiDuTemps = async (req, res) => {
    try {
        const emploi = await EmploiDuTemps.findByIdAndDelete(req.params.id);
        if (!emploi) return res.status(404).json({ message: 'Créneau introuvable.' });
        return res.status(200).json({ message: 'Créneau supprimé de l’emploi du temps.' });
    } catch (error) {
        console.error('Erreur deleteEmploiDuTemps :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
