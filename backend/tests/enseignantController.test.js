const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const enseignantController = require('../controllers/enseignantController');
const Enseignant = require('../models/Enseignant');
const EmploiDuTemps = require('../models/EmploiDuTemps');
const Seance = require('../models/Seance');
const Absence = require('../models/Absence');
const Seuil = require('../models/Seuil');
const Etudiant = require('../models/Etudiant');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Signalement = require('../models/Signalement');
const { createMockReq, createMockRes, stubProperties } = require('./helpers');

describe('Contrôleur enseignantController', () => {
    const restorers = [];

    afterEach(() => {
        while (restorers.length > 0) {
            restorers.pop()();
        }
    });

    it('getProfil retourne 404 si le profil enseignant est introuvable', async () => {
        restorers.push(stubProperties(Enseignant, {
            findOne: () => ({ populate: async () => null })
        }));

        const req = createMockReq({ user: { id: 'u1', roles: ['ENSEIGNANT'] } });
        const res = createMockRes();

        await enseignantController.getProfil(req, res);

        assert.equal(res.statusCode, 404);
        assert.match(res.body.message, /introuvable/i);
    });

    it('creerSeance rejette un créneau appartenant à un autre enseignant (403)', async () => {
        restorers.push(stubProperties(Enseignant, {
            findOne: async () => ({ _id: 'ens1', userId: 'u1' })
        }));
        restorers.push(stubProperties(EmploiDuTemps, {
            findById: async () => ({ _id: 'emp1', enseignantId: 'ens_autre' })
        }));

        const req = createMockReq({
            user: { id: 'u1', roles: ['ENSEIGNANT'] },
            body: { emploiDuTempsId: 'emp1', date: '2026-12-21' }
        });
        const res = createMockRes();

        await enseignantController.creerSeance(req, res);

        assert.equal(res.statusCode, 403);
        assert.match(res.body.message, /pas attribué/i);
    });

    it('creerSeance crée une séance valide pour le créneau de l’enseignant (201)', async () => {
        restorers.push(stubProperties(Enseignant, {
            findOne: async () => ({ _id: 'ens1', userId: 'u1' })
        }));
        restorers.push(stubProperties(EmploiDuTemps, {
            findById: async () => ({
                _id: 'emp1',
                enseignantId: 'ens1',
                groupeId: 'grp1',
                moduleId: 'mod1',
                heureDebut: '08:30',
                heureFin: '10:00',
                salle: 'Salle 101'
            })
        }));
        restorers.push(stubProperties(Seance, {
            findOne: async () => null,
            create: async (payload) => ({ _id: 'sea1', ...payload })
        }));

        const req = createMockReq({
            user: { id: 'u1', roles: ['ENSEIGNANT'] },
            body: { emploiDuTempsId: 'emp1', date: '2026-12-21' }
        });
        const res = createMockRes();

        await enseignantController.creerSeance(req, res);

        assert.equal(res.statusCode, 201);
        assert.equal(res.body.seance._id, 'sea1');
        assert.equal(res.body.seance.salle, 'Salle 101');
    });

    it('saisirAbsences rejette un statut d’absence invalide (400)', async () => {
        restorers.push(stubProperties(Enseignant, {
            findOne: async () => ({ _id: 'ens1', userId: 'u1' })
        }));

        const req = createMockReq({
            user: { id: 'u1', roles: ['ENSEIGNANT'] },
            params: { seanceId: 'sea1' },
            body: {
                absences: [{ etudiantId: 'etu1', statut: 'INCONNU' }]
            }
        });
        const res = createMockRes();

        await enseignantController.saisirAbsences(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.message, /statut valide/i);
    });

    it('saisirAbsences enregistre les présences et déclenche alerte + signalement automatique si seuil dépassé', async () => {
        const notificationsCreees = [];
        const signalementsCrees = [];
        let seanceSauvegardee = false;

        restorers.push(stubProperties(Enseignant, {
            findOne: async () => ({ _id: 'ens1', userId: 'u_ens1' })
        }));
        restorers.push(stubProperties(Seance, {
            findById: () => ({
                populate: () => ({
                    populate: async () => ({
                        _id: 'sea1',
                        enseignantId: 'ens1',
                        groupeId: { _id: 'grp1', code: 'GL-M1-A', nom: 'Groupe A' },
                        moduleId: { _id: 'mod1', code: 'INF06', nom: 'Cloud et DevOps' },
                        date: new Date('2026-12-21'),
                        statut: 'PLANIFIEE',
                        save: async () => { seanceSauvegardee = true; }
                    })
                })
            }),
            find: () => ({
                select: async () => [{ _id: 'sea1' }, { _id: 'sea2' }, { _id: 'sea3' }]
            })
        }));
        restorers.push(stubProperties(Absence, {
            findOneAndUpdate: async (query, update) => ({ _id: 'abs1', ...update }),
            countDocuments: async () => 3
        }));
        restorers.push(stubProperties(Seuil, {
            findOne: async () => ({ nombreAbsencesMax: 3, actif: true })
        }));
        restorers.push(stubProperties(User, {
            find: () => ({
                select: async () => [{ _id: 'adm1' }]
            })
        }));
        restorers.push(stubProperties(Etudiant, {
            findById: () => ({
                populate: async () => ({
                    _id: 'etu1',
                    matricule: 'ETU001',
                    userId: { _id: 'u_etu1', nom: 'Etudiant1', prenom: 'Test1' }
                })
            })
        }));
        restorers.push(stubProperties(Notification, {
            create: async (doc) => {
                notificationsCreees.push(doc);
                return doc;
            }
        }));
        restorers.push(stubProperties(Signalement, {
            findOne: async () => null,
            create: async (doc) => {
                signalementsCrees.push(doc);
                return doc;
            }
        }));

        const req = createMockReq({
            user: { id: 'u_ens1', roles: ['ENSEIGNANT'] },
            params: { seanceId: 'sea1' },
            body: {
                absences: [
                    { etudiantId: 'etu1', statut: 'ABSENT', remarque: 'Absent sans justificatif' }
                ]
            }
        });
        const res = createMockRes();

        await enseignantController.saisirAbsences(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(seanceSauvegardee, true);
        assert.equal(res.body.alertesSeuil.length, 1);
        assert.equal(res.body.alertesSeuil[0].totalAbsences, 3);
        assert.equal(res.body.alertesSeuil[0].signalementAuto, true);
        assert.equal(notificationsCreees.length, 3); // 1 étudiant + 1 admin + 1 enseignant
        assert.equal(signalementsCrees.length, 1);
        assert.equal(signalementsCrees[0].niveauGravite, 'ELEVE');
    });

    it('creerSignalement valide les champs et crée un signalement disciplinaire (201)', async () => {
        restorers.push(stubProperties(Etudiant, {
            findById: async () => ({ _id: 'etu1', matricule: 'ETU001' })
        }));
        restorers.push(stubProperties(Signalement, {
            create: async (doc) => ({ _id: 'sig1', ...doc })
        }));

        const req = createMockReq({
            user: { id: 'u_ens1', roles: ['ENSEIGNANT'] },
            body: {
                etudiantId: 'etu1',
                motif: 'Perturbation en séance',
                description: 'Comportement inapproprié pendant le TP.',
                niveauGravite: 'ELEVE'
            }
        });
        const res = createMockRes();

        await enseignantController.creerSignalement(req, res);

        assert.equal(res.statusCode, 201);
        assert.equal(res.body.signalement._id, 'sig1');
        assert.equal(res.body.signalement.niveauGravite, 'ELEVE');
    });

    it('creerSignalement rejette un niveau de gravité invalide (400)', async () => {
        const req = createMockReq({
            user: { id: 'u_ens1', roles: ['ENSEIGNANT'] },
            body: {
                etudiantId: 'etu1',
                motif: 'Incident',
                description: 'Détails',
                niveauGravite: 'EXTREME'
            }
        });
        const res = createMockRes();

        await enseignantController.creerSignalement(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.message, /gravité invalide/i);
    });

    it('changerMotDePasse rejette un nouveau mot de passe trop court (400)', async () => {
        const req = createMockReq({
            user: { id: 'u_ens1', roles: ['ENSEIGNANT'] },
            body: {
                motDePasseActuel: 'Test1234!',
                nouveauMotDePasse: 'abc',
                confirmationMotDePasse: 'abc'
            }
        });
        const res = createMockRes();

        await enseignantController.changerMotDePasse(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.message, /8 caractères/i);
    });

    it('changerMotDePasse rejette si le mot de passe actuel est incorrect (401)', async () => {
        const bcrypt = require('bcryptjs');
        const hashActuel = bcrypt.hashSync('Test1234!', 10);

        restorers.push(stubProperties(User, {
            findById: () => ({
                select: async () => ({
                    _id: 'u_ens1',
                    motDePasseHash: hashActuel,
                    save: async () => {}
                })
            })
        }));

        const req = createMockReq({
            user: { id: 'u_ens1', roles: ['ENSEIGNANT'] },
            body: {
                motDePasseActuel: 'MauvaisMdp!',
                nouveauMotDePasse: 'NouveauMdp123!',
                confirmationMotDePasse: 'NouveauMdp123!'
            }
        });
        const res = createMockRes();

        await enseignantController.changerMotDePasse(req, res);

        assert.equal(res.statusCode, 401);
        assert.match(res.body.message, /incorrect/i);
    });

    it('changerMotDePasse met à jour le mot de passe lorsque tout est valide (200)', async () => {
        const bcrypt = require('bcryptjs');
        const hashActuel = bcrypt.hashSync('Test1234!', 10);
        let saved = false;
        const fakeUser = {
            _id: 'u_ens1',
            motDePasseHash: hashActuel,
            save: async () => { saved = true; }
        };

        restorers.push(stubProperties(User, {
            findById: () => ({
                select: async () => fakeUser
            })
        }));

        const req = createMockReq({
            user: { id: 'u_ens1', roles: ['ENSEIGNANT'] },
            body: {
                motDePasseActuel: 'Test1234!',
                nouveauMotDePasse: 'NouveauMdp123!',
                confirmationMotDePasse: 'NouveauMdp123!'
            }
        });
        const res = createMockRes();

        await enseignantController.changerMotDePasse(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(saved, true);
        assert.equal(bcrypt.compareSync('NouveauMdp123!', fakeUser.motDePasseHash), true);
    });
});
