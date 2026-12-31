const { describe, it, afterEach } = require('node:test');
const assert = require('node:assert/strict');

const responsableController = require('../controllers/responsableController');
const Etudiant = require('../models/Etudiant');
const Enseignant = require('../models/Enseignant');
const Groupe = require('../models/Groupe');
const Module = require('../models/Module');
const Justificatif = require('../models/Justificatif');
const Signalement = require('../models/Signalement');
const DossierDisciplinaire = require('../models/DossierDisciplinaire');
const Seance = require('../models/Seance');
const Absence = require('../models/Absence');
const Seuil = require('../models/Seuil');
const Notification = require('../models/Notification');
const { createMockReq, createMockRes, stubProperties } = require('./helpers');

describe('Contrôleur responsableController', () => {
    const restorers = [];

    afterEach(() => {
        while (restorers.length > 0) {
            restorers.pop()();
        }
    });

    it('getVueGlobale retourne les indicateurs globaux du département (200)', async () => {
        restorers.push(stubProperties(Etudiant, { countDocuments: async () => 25 }));
        restorers.push(stubProperties(Enseignant, { countDocuments: async () => 10 }));
        restorers.push(stubProperties(Groupe, { countDocuments: async () => 4 }));
        restorers.push(stubProperties(Module, { countDocuments: async () => 6 }));
        restorers.push(stubProperties(Justificatif, { countDocuments: async () => 3 }));
        restorers.push(stubProperties(Signalement, { countDocuments: async () => 2 }));
        restorers.push(stubProperties(DossierDisciplinaire, { countDocuments: async () => 1 }));
        restorers.push(stubProperties(Seance, {
            find: () => ({
                populate: () => ({
                    populate: () => ({
                        populate: async () => []
                    })
                })
            })
        }));
        restorers.push(stubProperties(Seuil, { find: async () => [] }));

        const req = createMockReq({ user: { id: 'u1', roles: ['RESPONSABLE_DEPARTEMENT'] } });
        const res = createMockRes();

        await responsableController.getVueGlobale(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.departement.totalEtudiants, 25);
        assert.equal(res.body.departement.totalEnseignants, 10);
        assert.equal(res.body.departement.totalGroupes, 4);
        assert.equal(res.body.departement.totalSignalements, 2);
        assert.equal(res.body.assiduite.totalSeances, 0);
    });

    it('getStatistiquesGlobales calcule les totaux et dépassements de seuil (200)', async () => {
        restorers.push(stubProperties(Seance, {
            find: () => ({
                populate: () => ({
                    populate: () => ({
                        populate: async () => [
                            {
                                _id: 's1',
                                statut: 'TERMINEE',
                                groupeId: { _id: 'g1', code: 'G1', nom: 'Groupe 1' },
                                moduleId: { _id: 'm1', code: 'INF201', nom: 'Algo' },
                                enseignantId: { _id: 'e1', userId: { prenom: 'Karim', nom: 'Mansouri' } }
                            }
                        ]
                    })
                })
            })
        }));
        restorers.push(stubProperties(Absence, {
            find: () => ({
                populate: async () => [
                    {
                        seanceId: 's1',
                        statut: 'ABSENT',
                        etudiantId: {
                            _id: 'etu1',
                            matricule: '2024001',
                            userId: { prenom: 'Amine', nom: 'Benali', email: 'a@b.dz' }
                        }
                    }
                ]
            })
        }));
        restorers.push(stubProperties(Seuil, {
            find: async () => [{ groupeId: 'g1', moduleId: 'm1', nombreAbsencesMax: 1 }]
        }));

        const req = createMockReq({ user: { id: 'u1', roles: ['RESPONSABLE_DEPARTEMENT'] }, query: {} });
        const res = createMockRes();

        await responsableController.getStatistiquesGlobales(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.resume.totalAbsences, 1);
        assert.equal(res.body.resume.etudiantsEnAlerte, 1);
        assert.equal(res.body.enseignants.length, 1);
        assert.equal(res.body.enseignants[0].enseignantNom, 'Karim Mansouri');
    });

    it('marquerNotificationLue retourne 404 si introuvable', async () => {
        restorers.push(stubProperties(Notification, { findOneAndUpdate: async () => null }));

        const req = createMockReq({
            user: { id: 'u1', roles: ['RESPONSABLE_DEPARTEMENT'] },
            params: { notificationId: 'n404' }
        });
        const res = createMockRes();

        await responsableController.marquerNotificationLue(req, res);

        assert.equal(res.statusCode, 404);
    });
});
