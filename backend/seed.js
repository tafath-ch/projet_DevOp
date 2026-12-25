// Données de test pour l'espace étudiant (développement uniquement).
// Usage : node seed.js [email] [juge]
require('dotenv').config();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const User = require('./models/User');
const Groupe = require('./models/Groupe');
const Module = require('./models/Module');
const Enseignant = require('./models/Enseignant');
const EmploiDuTemps = require('./models/EmploiDuTemps');
const Seance = require('./models/Seance');
const Seuil = require('./models/Seuil');
const Etudiant = require('./models/Etudiant');
const Absence = require('./models/Absence');
const Justificatif = require('./models/Justificatif');
const Notification = require('./models/Notification');
const DossierDisciplinaire = require('./models/DossierDisciplinaire');
const Convocation = require('./models/Convocation');
const Decision = require('./models/Decision');
const Recours = require('./models/Recours');

const email = (process.argv[2] || 'etu@test.dz').toLowerCase();
const juge = process.argv[3] === 'juge';

const upsert = (Model, filter, data) =>
    Model.findOneAndUpdate(
        filter,
        { $setOnInsert: data },
        { upsert: true, returnDocument: 'after' }
    );

const MODULES = [
    { code: 'DEVOPS', nom: 'DevOps', prof: 'Benali' },
    { code: 'RESEAUX', nom: 'Réseaux', prof: 'Khelifi' },
    { code: 'BDD', nom: 'Base de données', prof: 'Messaoudi' },
    { code: 'GL', nom: 'Génie logiciel', prof: 'Hamdi' }
];

// [date, module, statut]
const LIGNES = [
    ['2026-11-03', 'DEVOPS', 'ABSENT'],
    ['2026-11-05', 'RESEAUX', 'RETARD'],
    ['2026-11-10', 'BDD', 'ABSENT'],
    ['2026-11-12', 'DEVOPS', 'JUSTIFIE'],
    ['2026-11-17', 'GL', 'ABSENT'],
    ['2026-11-19', 'RESEAUX', 'ABSENT']
];

const run = async () => {
    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({ email });
    if (!user) {
        console.error('Utilisateur introuvable : ' + email + ' (inscris-le d\'abord).');
        process.exit(1);
    }
    if (!user.roles.includes('ETUDIANT')) {
        console.error('Cet utilisateur n\'a pas le rôle ETUDIANT.');
        process.exit(1);
    }

    // 1. Nettoyer les données de cet étudiant
    const ancien = await Etudiant.findOne({ userId: user._id });
    if (ancien) {
        const dossiers = await DossierDisciplinaire.find({ etudiantId: ancien._id }).select('_id');
        const dossierIds = dossiers.map((d) => d._id);
        const decisions = await Decision.find({ dossierId: { $in: dossierIds } }).select('_id');
        await Recours.deleteMany({ decisionId: { $in: decisions.map((d) => d._id) } });
        await Decision.deleteMany({ dossierId: { $in: dossierIds } });
        await Convocation.deleteMany({ dossierId: { $in: dossierIds } });
        await DossierDisciplinaire.deleteMany({ etudiantId: ancien._id });
        await Justificatif.deleteMany({ etudiantId: ancien._id });
        await Absence.deleteMany({ etudiantId: ancien._id });
        await Etudiant.deleteOne({ _id: ancien._id });
    }
    await Notification.deleteMany({ utilisateurId: user._id });

    // 2. Données de référence (créées une seule fois)
    const groupe = await upsert(Groupe, { code: 'SEED-L3-G2' }, {
        nom: 'G2', niveau: 'Licence 3', specialite: 'Informatique',
        anneeUniversitaire: '2026/2027', effectif: 30
    });
    await Seance.deleteMany({ groupeId: groupe._id });

    const hash = await bcrypt.hash(crypto.randomUUID(), 10);
    const mods = {};
    for (const m of MODULES) {
        const prof = await upsert(User, { email: 'prof.' + m.prof.toLowerCase() + '@seed.dz' }, {
            nom: m.prof, prenom: 'Prof', motDePasseHash: hash,
            roles: ['ENSEIGNANT'], actif: true, dateCreation: new Date()
        });
        const ens = await upsert(Enseignant, { userId: prof._id }, {
            matriculeEnseignant: 'ENS-' + m.code, specialite: 'Informatique',
            grade: 'Professeur', departement: 'Informatique',
            dateRecrutement: new Date('2015-09-01'), statut: 'ACTIF'
        });
        const mod = await upsert(Module, { code: m.code }, {
            nom: m.nom, coefficient: 2, volumeHoraire: 30,
            niveau: 'Licence 3', semestre: 'S5'
        });
        const edt = await upsert(EmploiDuTemps, { groupeId: groupe._id, moduleId: mod._id }, {
            enseignantId: ens._id, jour: 'Dimanche',
            heureDebut: '08:00', heureFin: '09:30', salle: 'Salle A1'
        });
        await upsert(Seuil, { groupeId: groupe._id, moduleId: mod._id }, {
            nombreAbsencesMax: 5, periode: '2026/2027-S5', actif: true
        });
        mods[m.code] = { prof, ens, mod, edt };
    }

    // 3. L'étudiant
    await User.updateOne({ _id: user._id }, { telephone: '0555000000' });
    const etudiant = await Etudiant.create({
        userId: user._id,
        matricule: '2026' + user._id.toString().slice(-8),
        dateNaissance: new Date('2004-05-10'),
        adresse: 'Sétif, Algérie',
        niveau: 'Licence 3',
        groupeId: groupe._id
    });

    // 4. Séances et absences
    const absences = [];
    for (const [jour, code, statut] of LIGNES) {
        const { prof, ens, mod, edt } = mods[code];
        const date = new Date(jour + 'T08:00:00Z');
        const seance = await Seance.create({
            emploiDuTempsId: edt._id, groupeId: groupe._id, moduleId: mod._id,
            enseignantId: ens._id, date, heureDebut: '08:00', heureFin: '09:30',
            salle: 'Salle A1', statut: 'TERMINEE'
        });
        absences.push(await Absence.create({
            etudiantId: etudiant._id, seanceId: seance._id, date, statut, saisiPar: prof._id
        }));
    }

    await Justificatif.create({
        absenceId: absences[3]._id, etudiantId: etudiant._id,
        motif: 'Certificat médical', fichier: 'exemple.pdf',
        nomFichier: 'certificat.pdf', typeFichier: 'application/pdf',
        statut: 'ACCEPTE'
    });
    await Justificatif.create({
        absenceId: absences[5]._id, etudiantId: etudiant._id,
        motif: 'Décès dans la famille proche', fichier: 'exemple.pdf',
        nomFichier: 'attestation.pdf', typeFichier: 'application/pdf',
        statut: 'EN_ATTENTE'
    });

    // 5. Notifications
    await Notification.insertMany([
        { utilisateurId: user._id, titre: 'Seuil d\'absences', type: 'ALERTE',
          message: 'Vous approchez du seuil d\'absences autorisé (5).' },
        { utilisateurId: user._id, titre: 'Justificatif accepté', type: 'INFO',
          message: 'Votre justificatif du 12/11 a été accepté.' }
    ]);

    // 6. Dossier disciplinaire
    const responsable = mods.DEVOPS.prof._id;
    const dossier = await DossierDisciplinaire.create({
        etudiantId: etudiant._id,
        referenceDossier: 'DISC-2026-' + user._id.toString().slice(-6).toUpperCase(),
        statut: juge ? 'JUGE' : 'CONVOQUE',
        responsableId: responsable,
        observations: 'Absences répétées non justifiées'
    });
    await Convocation.create({
        dossierId: dossier._id, destinataireId: user._id, typeDestinataire: 'ETUDIANT',
        dateConvocation: new Date('2026-12-02T10:00:00Z'), lieu: 'Salle B12', statut: 'ENVOYEE'
    });
    if (juge) {
        await Decision.create({
            dossierId: dossier._id, seanceConseilId: new mongoose.Types.ObjectId(),
            type: 'AVERTISSEMENT', description: 'Avertissement écrit pour absences répétées.',
            dateDecision: new Date(), valideePar: responsable, statut: 'VALIDEE'
        });
    }

    console.log('Données créées pour ' + email + (juge ? ' (dossier jugé)' : ' (dossier convoqué)'));
    await mongoose.disconnect();
};

run().catch((err) => {
    console.error(err);
    process.exit(1);
});