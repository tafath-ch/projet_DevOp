const bcrypt = require('bcryptjs');
const Enseignant = require('../models/Enseignant');
const Etudiant = require('../models/Etudiant');
const EmploiDuTemps = require('../models/EmploiDuTemps');
const Seance = require('../models/Seance');
const Absence = require('../models/Absence');
const Seuil = require('../models/Seuil');
const Notification = require('../models/Notification');
const Signalement = require('../models/Signalement');
const User = require('../models/User');
const { buildStatistiquesPdf } = require('../utils/pdfExport');

const STATUTS_ABSENCE = ['PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE'];
const NIVEAUX_GRAVITE = ['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE'];
const SEUIL_ABSENCE_DEFAUT = 3;

const escapeCsv = (value) => {
    const str = String(value ?? '');
    if (str.includes('"') || str.includes(';') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

const getEnseignantByUserId = async (userId) => {
    return Enseignant.findOne({ userId });
};

/**
 * Calcule les statistiques d'absentéisme pour un enseignant donné,
 * avec filtrage optionnel par période (dateDebut / dateFin).
 */
const calculerStatistiquesEnseignant = async (enseignantId, { dateDebut, dateFin } = {}) => {
    const filtreSeance = { enseignantId };
    if (dateDebut || dateFin) {
        filtreSeance.date = {};
        if (dateDebut) {
            const dDebut = new Date(dateDebut);
            if (!Number.isNaN(dDebut.getTime())) {
                dDebut.setHours(0, 0, 0, 0);
                filtreSeance.date.$gte = dDebut;
            }
        }
        if (dateFin) {
            const dFin = new Date(dateFin);
            if (!Number.isNaN(dFin.getTime())) {
                dFin.setHours(23, 59, 59, 999);
                filtreSeance.date.$lte = dFin;
            }
        }
        if (Object.keys(filtreSeance.date).length === 0) {
            delete filtreSeance.date;
        }
    }

    const seances = await Seance.find(filtreSeance)
        .populate('groupeId', 'code nom niveau')
        .populate('moduleId', 'code nom');

    const seanceIds = seances.map((s) => s._id);
    const absences = seanceIds.length > 0
        ? await Absence.find({ seanceId: { $in: seanceIds } }).populate({
            path: 'etudiantId',
            select: 'matricule userId groupeId',
            populate: { path: 'userId', select: 'nom prenom email' }
        })
        : [];

    const seuils = await Seuil.find({ actif: true });
    const seuilMap = new Map();
    seuils.forEach((s) => {
        seuilMap.set(`${s.groupeId}_${s.moduleId}`, s.nombreAbsencesMax);
    });

    const parModuleGroupe = new Map();
    const parEtudiant = new Map();

    const seanceMap = new Map();
    seances.forEach((s) => {
        seanceMap.set(s._id.toString(), s);
        const gId = s.groupeId?._id?.toString() || String(s.groupeId);
        const mId = s.moduleId?._id?.toString() || String(s.moduleId);
        const key = `${gId}_${mId}`;
        if (!parModuleGroupe.has(key)) {
            parModuleGroupe.set(key, {
                groupeId: gId,
                groupeCode: s.groupeId?.code || 'N/A',
                groupeNom: s.groupeId?.nom || 'N/A',
                moduleId: mId,
                moduleCode: s.moduleId?.code || 'N/A',
                moduleNom: s.moduleId?.nom || 'N/A',
                nbSeances: 0,
                totalSaisies: 0,
                presents: 0,
                absents: 0,
                retards: 0,
                justifies: 0,
                seuilMax: seuilMap.get(key) || SEUIL_ABSENCE_DEFAUT
            });
        }
        parModuleGroupe.get(key).nbSeances += 1;
    });

    absences.forEach((a) => {
        const seance = seanceMap.get(a.seanceId?.toString());
        if (!seance) return;

        const gId = seance.groupeId?._id?.toString() || String(seance.groupeId);
        const mId = seance.moduleId?._id?.toString() || String(seance.moduleId);
        const mgKey = `${gId}_${mId}`;
        const mg = parModuleGroupe.get(mgKey);

        if (mg) {
            mg.totalSaisies += 1;
            if (a.statut === 'PRESENT') mg.presents += 1;
            if (a.statut === 'ABSENT') mg.absents += 1;
            if (a.statut === 'RETARD') mg.retards += 1;
            if (a.statut === 'JUSTIFIE') mg.justifies += 1;
        }

        const etuObj = a.etudiantId;
        const etuId = etuObj?._id?.toString() || String(a.etudiantId);
        const etuKey = `${etuId}_${mId}`;

        if (!parEtudiant.has(etuKey)) {
            parEtudiant.set(etuKey, {
                etudiantId: etuId,
                matricule: etuObj?.matricule || 'N/A',
                nom: etuObj?.userId?.nom || '',
                prenom: etuObj?.userId?.prenom || '',
                email: etuObj?.userId?.email || '',
                groupeCode: seance.groupeId?.code || 'N/A',
                moduleCode: seance.moduleId?.code || 'N/A',
                moduleNom: seance.moduleId?.nom || 'N/A',
                totalSaisies: 0,
                absents: 0,
                retards: 0,
                justifies: 0,
                seuilMax: seuilMap.get(mgKey) || SEUIL_ABSENCE_DEFAUT
            });
        }

        const etuStat = parEtudiant.get(etuKey);
        etuStat.totalSaisies += 1;
        if (a.statut === 'ABSENT') etuStat.absents += 1;
        if (a.statut === 'RETARD') etuStat.retards += 1;
        if (a.statut === 'JUSTIFIE') etuStat.justifies += 1;
    });

    const modulesGroupes = Array.from(parModuleGroupe.values()).map((item) => ({
        ...item,
        tauxAbsenteisme: item.totalSaisies > 0
            ? Number((((item.absents + item.justifies) / item.totalSaisies) * 100).toFixed(1))
            : 0
    }));

    const etudiants = Array.from(parEtudiant.values()).map((item) => ({
        ...item,
        tauxAbsenteisme: item.totalSaisies > 0
            ? Number((((item.absents + item.justifies) / item.totalSaisies) * 100).toFixed(1))
            : 0,
        seuilDepasse: item.absents >= item.seuilMax
    }));

    return {
        resume: {
            totalSeances: seances.length,
            totalAbsences: absences.filter((a) => a.statut === 'ABSENT').length,
            totalRetards: absences.filter((a) => a.statut === 'RETARD').length,
            etudiantsEnAlerte: etudiants.filter((e) => e.seuilDepasse).length
        },
        modulesGroupes,
        etudiants
    };
};

// GET /api/enseignant/profil
exports.getProfil = async (req, res) => {
    try {
        const enseignant = await Enseignant.findOne({ userId: req.user.id })
            .populate('userId', 'nom prenom email telephone roles');

        if (!enseignant) {
            return res.status(404).json({
                message: 'Profil enseignant introuvable.'
            });
        }

        const [nbEmplois, nbSeances, nbSignalements] = await Promise.all([
            EmploiDuTemps.countDocuments({ enseignantId: enseignant._id }),
            Seance.countDocuments({ enseignantId: enseignant._id }),
            Signalement.countDocuments({ signalePar: req.user.id })
        ]);

        return res.status(200).json({
            enseignant,
            compteurs: {
                emploisDuTemps: nbEmplois,
                seances: nbSeances,
                signalements: nbSignalements
            }
        });
    } catch (error) {
        console.error('Erreur getProfil enseignant :', error);
        return res.status(500).json({
            message: 'Erreur interne du serveur.'
        });
    }
};

// PUT /api/enseignant/profil/mot-de-passe
exports.changerMotDePasse = async (req, res) => {
    try {
        const { motDePasseActuel, nouveauMotDePasse, confirmationMotDePasse } = req.body;

        if (!motDePasseActuel || !nouveauMotDePasse || !confirmationMotDePasse) {
            return res.status(400).json({
                message: 'Tous les champs de mot de passe sont obligatoires.'
            });
        }

        if (nouveauMotDePasse !== confirmationMotDePasse) {
            return res.status(400).json({
                message: 'Les nouveaux mots de passe ne correspondent pas.'
            });
        }

        if (String(nouveauMotDePasse).length < 8) {
            return res.status(400).json({
                message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.'
            });
        }

        const user = await User.findById(req.user.id).select('+motDePasseHash');
        if (!user) {
            return res.status(404).json({ message: 'Compte utilisateur introuvable.' });
        }

        const valide = await bcrypt.compare(String(motDePasseActuel), user.motDePasseHash);
        if (!valide) {
            return res.status(401).json({ message: 'Le mot de passe actuel est incorrect.' });
        }

        user.motDePasseHash = await bcrypt.hash(String(nouveauMotDePasse), 10);
        await user.save();

        return res.status(200).json({
            message: 'Mot de passe modifié avec succès.'
        });
    } catch (error) {
        console.error('Erreur changerMotDePasse enseignant :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/emplois-du-temps
exports.getEmploisDuTemps = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const emplois = await EmploiDuTemps.find({ enseignantId: enseignant._id })
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom semestre')
            .sort({ jour: 1, heureDebut: 1 });

        return res.status(200).json(emplois);
    } catch (error) {
        console.error('Erreur getEmploisDuTemps :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/seances
exports.getSeances = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const seances = await Seance.find({ enseignantId: enseignant._id })
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom')
            .sort({ date: -1 });

        return res.status(200).json(seances);
    } catch (error) {
        console.error('Erreur getSeances :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// POST /api/enseignant/seances
exports.creerSeance = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const { emploiDuTempsId, date, heureDebut, heureFin, salle } = req.body;

        if (!emploiDuTempsId || !date) {
            return res.status(400).json({
                message: 'emploiDuTempsId et date sont obligatoires.'
            });
        }

        const emploi = await EmploiDuTemps.findById(emploiDuTempsId);
        if (!emploi) {
            return res.status(404).json({ message: 'Créneau d’emploi du temps introuvable.' });
        }

        if (emploi.enseignantId.toString() !== enseignant._id.toString()) {
            return res.status(403).json({
                message: 'Ce créneau d’emploi du temps ne vous est pas attribué.'
            });
        }

        const dateParsed = new Date(date);
        if (Number.isNaN(dateParsed.getTime())) {
            return res.status(400).json({ message: 'Date de séance invalide.' });
        }

        const debutJour = new Date(dateParsed);
        debutJour.setUTCHours(0, 0, 0, 0);
        const finJour = new Date(dateParsed);
        finJour.setUTCHours(23, 59, 59, 999);

        const seanceExistante = await Seance.findOne({
            emploiDuTempsId: emploi._id,
            date: { $gte: debutJour, $lte: finJour }
        });

        if (seanceExistante) {
            return res.status(200).json({
                message: 'Une séance existe déjà pour ce créneau à cette date.',
                seance: seanceExistante,
                dejaExistante: true
            });
        }

        const seance = await Seance.create({
            emploiDuTempsId: emploi._id,
            groupeId: emploi.groupeId,
            moduleId: emploi.moduleId,
            enseignantId: enseignant._id,
            date: dateParsed,
            heureDebut: heureDebut || emploi.heureDebut,
            heureFin: heureFin || emploi.heureFin,
            salle: salle || emploi.salle,
            statut: 'PLANIFIEE'
        });

        return res.status(201).json({
            message: 'Séance créée avec succès.',
            seance,
            dejaExistante: false
        });
    } catch (error) {
        console.error('Erreur creerSeance :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// PATCH /api/enseignant/seances/:seanceId/statut
exports.updateStatutSeance = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const { statut } = req.body;
        if (!['PLANIFIEE', 'TERMINEE', 'ANNULEE'].includes(statut)) {
            return res.status(400).json({ message: 'Statut invalide (PLANIFIEE, TERMINEE, ANNULEE).' });
        }

        const seance = await Seance.findById(req.params.seanceId);
        if (!seance) {
            return res.status(404).json({ message: 'Séance introuvable.' });
        }

        if (seance.enseignantId.toString() !== enseignant._id.toString()) {
            return res.status(403).json({ message: 'Accès interdit à cette séance.' });
        }

        seance.statut = statut;
        await seance.save();

        return res.status(200).json({
            message: statut === 'ANNULEE' ? 'Séance annulée.' : `Statut mis à jour : ${statut}.`,
            seance
        });
    } catch (error) {
        console.error('Erreur updateStatutSeance :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/seances/:seanceId/etudiants
exports.getEtudiantsSeance = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const seance = await Seance.findById(req.params.seanceId)
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom');

        if (!seance) {
            return res.status(404).json({ message: 'Séance introuvable.' });
        }

        if (seance.enseignantId.toString() !== enseignant._id.toString()) {
            return res.status(403).json({
                message: 'Accès interdit à cette séance.'
            });
        }

        const groupeId = seance.groupeId?._id || seance.groupeId;
        const moduleId = seance.moduleId?._id || seance.moduleId;

        const [etudiants, absencesSeance, seancesModule, seuilDoc] = await Promise.all([
            Etudiant.find({ groupeId })
                .populate('userId', 'nom prenom email')
                .sort({ matricule: 1 }),
            Absence.find({ seanceId: seance._id }),
            Seance.find({ groupeId, moduleId }).select('_id'),
            Seuil.findOne({ groupeId, moduleId, actif: true })
        ]);

        const seanceIdsModule = seancesModule.map((s) => s._id);
        const absencesModule = seanceIdsModule.length > 0
            ? await Absence.find({
                seanceId: { $in: seanceIdsModule },
                statut: 'ABSENT'
            })
            : [];

        const cumulMap = new Map();
        absencesModule.forEach((a) => {
            const key = a.etudiantId.toString();
            cumulMap.set(key, (cumulMap.get(key) || 0) + 1);
        });

        const saisieMap = new Map();
        absencesSeance.forEach((a) => {
            saisieMap.set(a.etudiantId.toString(), a);
        });

        const seuilMax = seuilDoc ? seuilDoc.nombreAbsencesMax : SEUIL_ABSENCE_DEFAUT;

        const resultat = etudiants.map((etu) => {
            const idStr = etu._id.toString();
            const saisie = saisieMap.get(idStr);
            const totalAbsencesModule = cumulMap.get(idStr) || 0;
            return {
                etudiantId: idStr,
                matricule: etu.matricule,
                nom: etu.userId?.nom || '',
                prenom: etu.userId?.prenom || '',
                email: etu.userId?.email || '',
                statut: saisie ? saisie.statut : 'PRESENT',
                remarque: saisie?.remarque || '',
                dejaSaisi: Boolean(saisie),
                totalAbsencesModule,
                seuilMax,
                seuilDepasse: totalAbsencesModule >= seuilMax
            };
        });

        return res.status(200).json({
            seance,
            seuilMax,
            etudiants: resultat
        });
    } catch (error) {
        console.error('Erreur getEtudiantsSeance :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// POST /api/enseignant/seances/:seanceId/absences
exports.saisirAbsences = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const { absences, terminerSeance = true } = req.body;
        if (!Array.isArray(absences) || absences.length === 0) {
            return res.status(400).json({
                message: 'La liste des absences à enregistrer est obligatoire.'
            });
        }

        for (const item of absences) {
            if (!item.etudiantId || !STATUTS_ABSENCE.includes(item.statut)) {
                return res.status(400).json({
                    message: 'Chaque entrée doit contenir etudiantId et un statut valide (PRESENT, ABSENT, RETARD, JUSTIFIE).'
                });
            }
        }

        const seance = await Seance.findById(req.params.seanceId)
            .populate('moduleId', 'code nom')
            .populate('groupeId', 'code nom');

        if (!seance) {
            return res.status(404).json({ message: 'Séance introuvable.' });
        }

        if (seance.enseignantId.toString() !== enseignant._id.toString()) {
            return res.status(403).json({
                message: 'Vous ne pouvez saisir les absences que pour vos propres séances.'
            });
        }

        const enregistrements = [];
        for (const item of absences) {
            const doc = await Absence.findOneAndUpdate(
                { etudiantId: item.etudiantId, seanceId: seance._id },
                {
                    etudiantId: item.etudiantId,
                    seanceId: seance._id,
                    date: seance.date,
                    statut: item.statut,
                    remarque: item.remarque || null,
                    saisiPar: req.user.id,
                    dateSaisie: new Date()
                },
                { upsert: true, new: true }
            );
            enregistrements.push(doc);
        }

        if (terminerSeance && seance.statut !== 'TERMINEE') {
            seance.statut = 'TERMINEE';
            await seance.save();
        }

        // Vérification automatique des seuils pour les étudiants marqués ABSENT
        const groupeId = seance.groupeId?._id || seance.groupeId;
        const moduleId = seance.moduleId?._id || seance.moduleId;
        const absentsIds = absences
            .filter((item) => item.statut === 'ABSENT')
            .map((item) => item.etudiantId);

        const alertesSeuil = [];

        if (absentsIds.length > 0) {
            const [seuilDoc, seancesModule, admins] = await Promise.all([
                Seuil.findOne({ groupeId, moduleId, actif: true }),
                Seance.find({ groupeId, moduleId }).select('_id'),
                User.find({
                    roles: { $in: ['ADMIN', 'PERSONNEL_ADMINISTRATIF'] },
                    actif: true
                }).select('_id')
            ]);

            const seuilMax = seuilDoc ? seuilDoc.nombreAbsencesMax : SEUIL_ABSENCE_DEFAUT;
            const seanceIdsModule = seancesModule.map((s) => s._id);

            for (const etudiantId of absentsIds) {
                const totalAbsences = await Absence.countDocuments({
                    etudiantId,
                    seanceId: { $in: seanceIdsModule },
                    statut: 'ABSENT'
                });

                if (totalAbsences >= seuilMax) {
                    const etudiant = await Etudiant.findById(etudiantId)
                        .populate('userId', 'nom prenom');

                    const nomComplet = etudiant?.userId
                        ? `${etudiant.userId.prenom} ${etudiant.userId.nom}`
                        : String(etudiantId);
                    const moduleLabel = seance.moduleId?.nom || 'Module';

                    // Notification à l'étudiant
                    if (etudiant?.userId?._id) {
                        await Notification.create({
                            utilisateurId: etudiant.userId._id,
                            titre: `Alerte seuil d'absences (${moduleLabel})`,
                            message: `Vous avez atteint ${totalAbsences} absence(s) non justifiée(s) en ${moduleLabel} (seuil : ${seuilMax}).`,
                            type: 'ALERTE_SEUIL'
                        });
                    }

                    // Notification à l'administration
                    for (const admin of admins) {
                        await Notification.create({
                            utilisateurId: admin._id,
                            titre: `Seuil d'absences dépassé - ${nomComplet}`,
                            message: `L'étudiant ${nomComplet} (${etudiant?.matricule || 'N/A'}) a atteint ${totalAbsences}/${seuilMax} absences en ${moduleLabel}.`,
                            type: 'ALERTE_SEUIL'
                        });
                    }

                    // Notification persistée à l'enseignant
                    if (req.user?.id) {
                        await Notification.create({
                            utilisateurId: req.user.id,
                            titre: `Alerte seuil - ${nomComplet} (${moduleLabel})`,
                            message: `${nomComplet} (${etudiant?.matricule || 'N/A'}) a atteint ${totalAbsences}/${seuilMax} absences en ${moduleLabel}.`,
                            type: 'ALERTE_SEUIL'
                        });
                    }

                    // Déclenchement automatique d'un signalement vers le Module B (Conseil de discipline)
                    const motifAuto = `Seuil d'absences dépassé (${moduleLabel})`;
                    const dejaSignale = await Signalement.findOne({
                        etudiantId,
                        motif: motifAuto
                    });

                    if (!dejaSignale) {
                        await Signalement.create({
                            etudiantId,
                            signalePar: req.user.id,
                            motif: motifAuto,
                            description: `Signalement automatique généré suite au dépassement du seuil (${totalAbsences}/${seuilMax} absences) dans le module ${moduleLabel}.`,
                            niveauGravite: totalAbsences > seuilMax ? 'CRITIQUE' : 'ELEVE'
                        });
                    }

                    alertesSeuil.push({
                        etudiantId: String(etudiantId),
                        matricule: etudiant?.matricule || 'N/A',
                        nomComplet,
                        totalAbsences,
                        seuilMax,
                        signalementAuto: !dejaSignale
                    });
                }
            }
        }

        return res.status(200).json({
            message: `${enregistrements.length} présence(s)/absence(s) enregistrée(s).`,
            enregistrements,
            alertesSeuil
        });
    } catch (error) {
        console.error('Erreur saisirAbsences :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/statistiques
exports.getStatistiques = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const { dateDebut, dateFin } = req.query;
        const stats = await calculerStatistiquesEnseignant(enseignant._id, { dateDebut, dateFin });
        return res.status(200).json(stats);
    } catch (error) {
        console.error('Erreur getStatistiques :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/statistiques/export
exports.exporterStatistiquesCsv = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const { dateDebut, dateFin } = req.query;
        const stats = await calculerStatistiquesEnseignant(enseignant._id, { dateDebut, dateFin });
        const lignes = [
            'Matricule;Nom;Prenom;Groupe;Module;Absences;Retards;Justifiees;TauxAbsenteisme(%);SeuilMax;SeuilDepasse'
        ];

        stats.etudiants.forEach((e) => {
            lignes.push([
                escapeCsv(e.matricule),
                escapeCsv(e.nom),
                escapeCsv(e.prenom),
                escapeCsv(e.groupeCode),
                escapeCsv(`${e.moduleCode} - ${e.moduleNom}`),
                escapeCsv(e.absents),
                escapeCsv(e.retards),
                escapeCsv(e.justifies),
                escapeCsv(e.tauxAbsenteisme),
                escapeCsv(e.seuilMax),
                escapeCsv(e.seuilDepasse ? 'OUI' : 'NON')
            ].join(';'));
        });

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="statistiques-absences.csv"');
        return res.status(200).send('\uFEFF' + lignes.join('\n'));
    } catch (error) {
        console.error('Erreur exporterStatistiquesCsv :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/statistiques/export-pdf
exports.exporterStatistiquesPdf = async (req, res) => {
    try {
        const enseignant = await Enseignant.findOne({ userId: req.user.id })
            .populate('userId', 'nom prenom email');
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const { dateDebut, dateFin } = req.query;
        const stats = await calculerStatistiquesEnseignant(enseignant._id, { dateDebut, dateFin });
        const enseignantNom = enseignant.userId
            ? `${enseignant.userId.prenom || ''} ${enseignant.userId.nom || ''}`.trim()
            : 'Enseignant';

        let periode = 'Toutes les periodes';
        if (dateDebut && dateFin) {
            periode = `Du ${dateDebut} au ${dateFin}`;
        } else if (dateDebut) {
            periode = `A partir du ${dateDebut}`;
        } else if (dateFin) {
            periode = `Jusqu'au ${dateFin}`;
        }

        const pdfBuffer = buildStatistiquesPdf(stats, { enseignantNom, periode });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="statistiques-absences.pdf"');
        return res.status(200).send(pdfBuffer);
    } catch (error) {
        console.error('Erreur exporterStatistiquesPdf :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/notifications
exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ utilisateurId: req.user.id })
            .sort({ dateCreation: -1 })
            .limit(50);

        return res.status(200).json(notifications);
    } catch (error) {
        console.error('Erreur getNotifications :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// PATCH /api/enseignant/notifications/lire-tout
exports.marquerToutesNotificationsLues = async (req, res) => {
    try {
        await Notification.updateMany(
            { utilisateurId: req.user.id, lu: false },
            { $set: { lu: true } }
        );
        return res.status(200).json({ message: 'Toutes les notifications ont été marquées comme lues.' });
    } catch (error) {
        console.error('Erreur marquerToutesNotificationsLues :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// PATCH /api/enseignant/notifications/:notificationId/lire
exports.marquerNotificationLue = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.notificationId, utilisateurId: req.user.id },
            { $set: { lu: true } },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ message: 'Notification introuvable.' });
        }

        return res.status(200).json(notification);
    } catch (error) {
        console.error('Erreur marquerNotificationLue :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/etudiants
exports.getEtudiantsEnseignant = async (req, res) => {
    try {
        const enseignant = await getEnseignantByUserId(req.user.id);
        if (!enseignant) {
            return res.status(404).json({ message: 'Profil enseignant introuvable.' });
        }

        const emplois = await EmploiDuTemps.find({ enseignantId: enseignant._id }).select('groupeId');
        const groupeIds = [...new Set(emplois.map((e) => e.groupeId.toString()))];

        if (groupeIds.length === 0) {
            return res.status(200).json([]);
        }

        const etudiants = await Etudiant.find({ groupeId: { $in: groupeIds } })
            .populate('userId', 'nom prenom email')
            .populate('groupeId', 'code nom')
            .sort({ matricule: 1 });

        return res.status(200).json(etudiants);
    } catch (error) {
        console.error('Erreur getEtudiantsEnseignant :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/enseignant/signalements
exports.getSignalements = async (req, res) => {
    try {
        const signalements = await Signalement.find({ signalePar: req.user.id })
            .populate({
                path: 'etudiantId',
                select: 'matricule userId groupeId',
                populate: [
                    { path: 'userId', select: 'nom prenom email' },
                    { path: 'groupeId', select: 'code nom' }
                ]
            })
            .sort({ dateSignalement: -1 });

        return res.status(200).json(signalements);
    } catch (error) {
        console.error('Erreur getSignalements :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// POST /api/enseignant/signalements
exports.creerSignalement = async (req, res) => {
    try {
        const { etudiantId, motif, description, niveauGravite = 'MOYEN', piecesJointes = [] } = req.body;

        if (!etudiantId || !motif || !description) {
            return res.status(400).json({
                message: 'etudiantId, motif et description sont obligatoires.'
            });
        }

        if (!NIVEAUX_GRAVITE.includes(niveauGravite)) {
            return res.status(400).json({
                message: 'Niveau de gravité invalide (FAIBLE, MOYEN, ELEVE, CRITIQUE).'
            });
        }

        const etudiant = await Etudiant.findById(etudiantId);
        if (!etudiant) {
            return res.status(404).json({ message: 'Étudiant introuvable.' });
        }

        const piecesManuelles = Array.isArray(piecesJointes)
            ? piecesJointes
            : typeof piecesJointes === 'string' && piecesJointes.trim()
                ? (() => {
                    try {
                        const parsed = JSON.parse(piecesJointes);
                        return Array.isArray(parsed) ? parsed : [piecesJointes.trim()];
                    } catch {
                        return [piecesJointes.trim()];
                    }
                })()
                : [];

        const fichiersUploades = Array.isArray(req.files)
            ? req.files.map((f) => f.filename)
            : [];

        const signalement = await Signalement.create({
            etudiantId,
            signalePar: req.user.id,
            motif: motif.trim(),
            description: description.trim(),
            niveauGravite,
            piecesJointes: [...piecesManuelles, ...fichiersUploades]
        });

        return res.status(201).json({
            message: 'Signalement transmis au conseil de discipline avec succès.',
            signalement
        });
    } catch (error) {
        console.error('Erreur creerSignalement :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
