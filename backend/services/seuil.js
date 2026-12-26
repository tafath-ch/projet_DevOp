const Absence = require('../models/Absence');
const Justificatif = require('../models/Justificatif');
const Seuil = require('../models/Seuil');
const Module = require('../models/Module');
require('../models/Seance'); // nécessaire pour populate('seanceId')

const RATIO_ATTENTION = 0.8;
const ORDRE_STATUTS = ['NON_DEFINI', 'NORMAL', 'ATTENTION', 'DEPASSE'];

// Fonction pure : statut d'un module par rapport à son seuil
function calculerStatutSeuil(nombreAbsences, nombreMax) {
    if (!Number.isInteger(nombreMax) || nombreMax <= 0) return 'NON_DEFINI';
    if (nombreAbsences > nombreMax) return 'DEPASSE';
    if (nombreAbsences >= Math.ceil(nombreMax * RATIO_ATTENTION)) return 'ATTENTION';
    return 'NORMAL';
}

// Fonction pure : compte les absences par module
function compterAbsences(absences, idsJustificatifsAcceptes) {
    const acceptes = new Set(idsJustificatifsAcceptes.map(String));
    const parModule = new Map();

    for (const absence of absences) {
        const moduleId = absence.seanceId && absence.seanceId.moduleId;
        if (!moduleId) continue;

        const cle = String(moduleId);
        if (!parModule.has(cle)) {
            parModule.set(cle, { absencesNonJustifiees: 0, absencesJustifiees: 0, retards: 0 });
        }
        const compteur = parModule.get(cle);

        if (absence.statut === 'RETARD') {
            compteur.retards += 1;
        } else if (absence.statut === 'JUSTIFIE' || acceptes.has(String(absence._id))) {
            compteur.absencesJustifiees += 1;
        } else if (absence.statut === 'ABSENT') {
            compteur.absencesNonJustifiees += 1;
        }
    }
    return parModule;
}

// Statut le plus grave d'une liste de statuts
function pireStatut(statuts) {
    return statuts.reduce(
        (pire, s) => (ORDRE_STATUTS.indexOf(s) > ORDRE_STATUTS.indexOf(pire) ? s : pire),
        'NORMAL'
    );
}

// Synthèse par module pour un étudiant (document de la collection etudiants)
async function calculerSyntheseSeuils(etudiant) {
    const absences = await Absence.find({
        etudiantId: etudiant._id,
        statut: { $in: ['ABSENT', 'RETARD', 'JUSTIFIE'] }
    })
        .populate({ path: 'seanceId', select: 'moduleId' })
        .lean();

    const [idsAcceptes, seuils] = await Promise.all([
        Justificatif.distinct('absenceId', {
            absenceId: { $in: absences.map((a) => a._id) },
            statut: 'ACCEPTE'
        }),
        Seuil.find({ groupeId: etudiant.groupeId, actif: true }).lean()
    ]);

    const comptes = compterAbsences(absences, idsAcceptes);
    const seuilParModule = new Map(seuils.map((s) => [String(s.moduleId), s.nombreAbsencesMax]));

    const idsModules = [...new Set([...comptes.keys(), ...seuilParModule.keys()])];
    const modules = await Module.find({ _id: { $in: idsModules } }).select('code nom').lean();

    return modules
        .map((m) => {
            const c = comptes.get(String(m._id)) || {
                absencesNonJustifiees: 0,
                absencesJustifiees: 0,
                retards: 0
            };
            const max = seuilParModule.has(String(m._id)) ? seuilParModule.get(String(m._id)) : null;
            return {
                moduleId: m._id,
                code: m.code,
                nom: m.nom,
                ...c,
                seuil: max,
                statut: calculerStatutSeuil(c.absencesNonJustifiees, max)
            };
        })
        .sort((a, b) => a.nom.localeCompare(b.nom));
}

module.exports = { calculerStatutSeuil, compterAbsences, pireStatut, calculerSyntheseSeuils };