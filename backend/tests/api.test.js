const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../models/User', () => ({ findById: jest.fn() }));

const User = require('../models/User');
const app = require('../app');

const ID = '64b7f0c2a1b2c3d4e5f60718';
const token = (roles) => jwt.sign({ id: ID, roles }, process.env.JWT_SECRET);
const utilisateur = (roles, actif = true) => ({
    _id: { toString: () => ID },
    actif,
    roles
});

describe('API', () => {
    test('GET /api/health répond 200', async () => {
        const res = await request(app).get('/api/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('OK');
    });

    test('GET /api/student/summary sans token répond 401', async () => {
        const res = await request(app).get('/api/student/summary');
        expect(res.status).toBe(401);
    });

    test('un token invalide répond 401', async () => {
        const res = await request(app)
            .get('/api/student/summary')
            .set('Authorization', 'Bearer pas-un-vrai-token');
        expect(res.status).toBe(401);
    });

    test('un enseignant ne peut pas accéder à l’espace étudiant (403)', async () => {
        User.findById.mockResolvedValue(utilisateur(['ENSEIGNANT']));
        const res = await request(app)
            .get('/api/student/summary')
            .set('Authorization', `Bearer ${token(['ENSEIGNANT'])}`);
        expect(res.status).toBe(403);
    });

    test('un compte désactivé est refusé (403)', async () => {
        User.findById.mockResolvedValue(utilisateur(['ETUDIANT'], false));
        const res = await request(app)
            .get('/api/student/summary')
            .set('Authorization', `Bearer ${token(['ETUDIANT'])}`);
        expect(res.status).toBe(403);
    });

    test('un étudiant ne peut pas accéder à l’administration (403)', async () => {
        User.findById.mockResolvedValue(utilisateur(['ETUDIANT']));
        const res = await request(app)
            .get('/api/admin/users')
            .set('Authorization', `Bearer ${token(['ETUDIANT'])}`);
        expect(res.status).toBe(403);
    });
});