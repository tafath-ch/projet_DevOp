const Etudiant = require('../models/Etudiant');
const Enseignant = require('../models/Enseignant');
const Groupe = require('../models/Groupe');
const Module = require('../models/Module');
const EmploiDuTemps = require('../models/EmploiDuTemps');
const Seance = require('../models/Seance');
const Absence = require('../models/Absence');
const Seuil = require('../models/Seuil');
const Signalement = require('../models/Signalement');
const DossierDisciplinaire = require('../models/DossierDisciplinaire');
const Justificatif = require('../models/Justificatif');
const Notification = require('../models/Notification');
const { buildStatistiquesPdf } = require('../utils/pdfExport');

const SEUIL_ABSENCE_DEFAUT = 3;

const escapeCsv = (value) => {
    const str = String(value ?? '');
    if (str.includes('"') || str.includes(';') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
};

/**
 * Calcule les statistiques globales d'absentéisme du département,
 * filtrables par période (dateDebut / dateFin), groupeId et moduleId.
 */
const calculerStatistiquesDepartement = async ({ dateDebut, dateFin, groupeId, moduleId } = {}) => {
    const filtreSeance = {};
    if (groupeId) filtreSeance.groupeId = groupeId;
    if (moduleId) filtreSeance.moduleId = moduleId;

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
        .populate('moduleId', 'code nom')
        .populate({
            path: 'enseignantId',
            populate: { path: 'userId', select: 'nom prenom' }
        });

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
    const parEnseignant = new Map();
    const seanceMap = new Map();

    seances.forEach((s) => {
        seanceMap.set(s._id.toString(), s);
        const gId = s.groupeId?._id?.toString() || String(s.groupeId);
        const mId = s.moduleId?._id?.toString() || String(s.moduleId);
        const eId = s.enseignantId?._id?.toString() || String(s.enseignantId);
        const mgKey = `${gId}_${mId}`;

        if (!parModuleGroupe.has(mgKey)) {
            parModuleGroupe.set(mgKey, {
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
                seuilMax: seuilMap.get(mgKey) || SEUIL_ABSENCE_DEFAUT
            });
        }
        parModuleGroupe.get(mgKey).nbSeances += 1;

        if (!parEnseignant.has(eId)) {
            const nomProf = s.enseignantId?.userId
                ? `${s.enseignantId.userId.prenom || ''} ${s.enseignantId.userId.nom || ''}`.trim()
                : 'Enseignant';
            parEnseignant.set(eId, {
                enseignantId: eId,
                enseignantNom: nomProf,
                nbSeances: 0,
                seancesTerminees: 0,
                absents: 0,
                retards: 0
            });
        }
        const ensStat = parEnseignant.get(eId);
        ensStat.nbSeances += 1;
        if (s.statut === 'TERMINEE') ensStat.seancesTerminees += 1;
    });

    absences.forEach((a) => {
        const seance = seanceMap.get(a.seanceId?.toString());
        if (!seance) return;

        const gId = seance.groupeId?._id?.toString() || String(seance.groupeId);
        const mId = seance.moduleId?._id?.toString() || String(seance.moduleId);
        const eId = seance.enseignantId?._id?.toString() || String(seance.enseignantId);
        const mgKey = `${gId}_${mId}`;
        const mg = parModuleGroupe.get(mgKey);

        if (mg) {
            mg.totalSaisies += 1;
            if (a.statut === 'PRESENT') mg.presents += 1;
            if (a.statut === 'ABSENT') mg.absents += 1;
            if (a.statut === 'RETARD') mg.retards += 1;
            if (a.statut === 'JUSTIFIE') mg.justifies += 1;
        }

        const ensStat = parEnseignant.get(eId);
        if (ensStat) {
            if (a.statut === 'ABSENT') ensStat.absents += 1;
            if (a.statut === 'RETARD') ensStat.retards += 1;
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

    const totalSaisies = absences.length;
    const totalAbsences = absences.filter((a) => a.statut === 'ABSENT').length;
    const totalJustifiees = absences.filter((a) => a.statut === 'JUSTIFIE').length;
    const totalRetards = absences.filter((a) => a.statut === 'RETARD').length;

    return {
        resume: {
            totalSeances: seances.length,
            totalAbsences,
            totalJustifiees,
            totalRetards,
            tauxAbsenteismeGlobal: totalSaisies > 0
                ? Number((((totalAbsences + totalJustifiees) / totalSaisies) * 100).toFixed(1))
                : 0,
            etudiantsEnAlerte: etudiants.filter((e) => e.seuilDepasse).length
        },
        modulesGroupes,
        etudiants,
        enseignants: Array.from(parEnseignant.values())
    };
};

// GET /api/responsable/vue-globale
exports.getVueGlobale = async (req, res) => {
    try {
        const [
            totalEtudiants,
            totalEnseignants,
            totalGroupes,
            totalModules,
            justificatifsEnAttente,
            totalSignalements,
            totalDossiers,
            dossiersOuverts,
            stats
        ] = await Promise.all([
            Etudiant.countDocuments(),
            Enseignant.countDocuments(),
            Groupe.countDocuments(),
            Module.countDocuments(),
            Justificatif.countDocuments({ statut: 'EN_ATTENTE' }),
            Signalement.countDocuments(),
            DossierDisciplinaire.countDocuments(),
            DossierDisciplinaire.countDocuments({ statut: { $ne: 'CLOTURE' } }),
            calculerStatistiquesDepartement()
        ]);

        return res.status(200).json({
            departement: {
                totalEtudiants,
                totalEnseignants,
                totalGroupes,
                totalModules,
                justificatifsEnAttente,
                totalSignalements,
                totalDossiers,
                dossiersOuverts
            },
            assiduite: stats.resume,
            etudiantsCritiques: stats.etudiants.filter((e) => e.seuilDepasse).slice(0, 10)
        });
    } catch (error) {
        console.error('Erreur getVueGlobale responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/statistiques
exports.getStatistiquesGlobales = async (req, res) => {
    try {
        const { dateDebut, dateFin, groupeId, moduleId } = req.query;
        const stats = await calculerStatistiquesDepartement({ dateDebut, dateFin, groupeId, moduleId });
        return res.status(200).json(stats);
    } catch (error) {
        console.error('Erreur getStatistiquesGlobales :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/statistiques/export-csv
exports.exporterStatistiquesCsv = async (req, res) => {
    try {
        const { dateDebut, dateFin, groupeId, moduleId } = req.query;
        const stats = await calculerStatistiquesDepartement({ dateDebut, dateFin, groupeId, moduleId });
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
        res.setHeader('Content-Disposition', 'attachment; filename="statistiques-departement.csv"');
        return res.status(200).send('\uFEFF' + lignes.join('\n'));
    } catch (error) {
        console.error('Erreur exporterStatistiquesCsv responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/statistiques/export-pdf
exports.exporterStatistiquesPdf = async (req, res) => {
    try {
        const { dateDebut, dateFin, groupeId, moduleId } = req.query;
        const stats = await calculerStatistiquesDepartement({ dateDebut, dateFin, groupeId, moduleId });

        let periode = 'Toutes les periodes';
        if (dateDebut && dateFin) periode = `Du ${dateDebut} au ${dateFin}`;
        else if (dateDebut) periode = `A partir du ${dateDebut}`;
        else if (dateFin) periode = `Jusqu'au ${dateFin}`;

        const pdfBuffer = buildStatistiquesPdf(stats, {
            enseignantNom: 'Responsable de Departement (Vue Globale)',
            periode
        });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="statistiques-departement.pdf"');
        return res.status(200).send(pdfBuffer);
    } catch (error) {
        console.error('Erreur exporterStatistiquesPdf responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/referentiels
exports.getReferentiels = async (req, res) => {
    try {
        const [groupes, modules, enseignants, etudiants] = await Promise.all([
            Groupe.find().sort({ niveau: 1, code: 1 }),
            Module.find().sort({ niveau: 1, semestre: 1, code: 1 }),
            Enseignant.find().populate('userId', 'nom prenom email').sort({ matriculeEnseignant: 1 }),
            Etudiant.find().populate('userId', 'nom prenom email').populate('groupeId', 'code nom').sort({ matricule: 1 })
        ]);
        return res.status(200).json({ groupes, modules, enseignants, etudiants });
    } catch (error) {
        console.error('Erreur getReferentiels responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/emplois-du-temps
exports.getEmploisDuTemps = async (req, res) => {
    try {
        const emplois = await EmploiDuTemps.find()
            .populate('groupeId', 'code nom niveau')
            .populate('moduleId', 'code nom semestre')
            .populate({
                path: 'enseignantId',
                populate: { path: 'userId', select: 'nom prenom email' }
            })
            .sort({ jour: 1, heureDebut: 1 });
        return res.status(200).json(emplois);
    } catch (error) {
        console.error('Erreur getEmploisDuTemps responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/discipline
exports.getVueDiscipline = async (req, res) => {
    try {
        const [signalements, dossiers] = await Promise.all([
            Signalement.find()
                .populate({
                    path: 'etudiantId',
                    select: 'matricule userId groupeId',
                    populate: [
                        { path: 'userId', select: 'nom prenom email' },
                        { path: 'groupeId', select: 'code nom' }
                    ]
                })
                .populate('signalePar', 'nom prenom')
                .sort({ dateSignalement: -1 })
                .limit(50),
            DossierDisciplinaire.find()
                .populate({
                    path: 'etudiantId',
                    select: 'matricule userId groupeId',
                    populate: [
                        { path: 'userId', select: 'nom prenom email' },
                        { path: 'groupeId', select: 'code nom' }
                    ]
                })
                .sort({ dateCreation: -1 })
                .limit(50)
        ]);

        const repartitionStatuts = {};
        dossiers.forEach((d) => {
            repartitionStatuts[d.statut] = (repartitionStatuts[d.statut] || 0) + 1;
        });

        const repartitionGravite = {};
        signalements.forEach((s) => {
            repartitionGravite[s.niveauGravite] = (repartitionGravite[s.niveauGravite] || 0) + 1;
        });

        return res.status(200).json({
            signalements,
            dossiers,
            repartitionStatuts,
            repartitionGravite
        });
    } catch (error) {
        console.error('Erreur getVueDiscipline responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// GET /api/responsable/notifications
exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ utilisateurId: req.user.id })
            .sort({ dateCreation: -1 })
            .limit(50);
        return res.status(200).json(notifications);
    } catch (error) {
        console.error('Erreur getNotifications responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};

// PATCH /api/responsable/notifications/:notificationId/lire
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
        console.error('Erreur marquerNotificationLue responsable :', error);
        return res.status(500).json({ message: 'Erreur interne du serveur.' });
    }
};
