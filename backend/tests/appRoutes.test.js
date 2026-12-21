const { describe, it, before, after, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const jwt = require('jsonwebtoken');

const app = require('../server');
const User = require('../models/User');
const { stubProperties } = require('./helpers');

describe('Tests d’intégration HTTP Express (routes principales)', () => {
    let server;
    let baseUrl;
    let restoreUser;
    const prevSecret = process.env.JWT_SECRET;

    before(async () => {
        process.env.JWT_SECRET = 'integration_test_secret';
        await new Promise((resolve) => {
            server = http.createServer(app);
            server.listen(0, '127.0.0.1', () => {
                const { port } = server.address();
                baseUrl = `http://127.0.0.1:${port}`;
                resolve();
            });
        });
    });

    after(async () => {
        process.env.JWT_SECRET = prevSecret;
        if (server) {
            await new Promise((resolve) => server.close(resolve));
        }
    });

    afterEach(() => {
        if (restoreUser) {
            restoreUser();
            restoreUser = null;
        }
    });

    it('GET / retourne le message de bienvenue de l’API', async () => {
        const response = await fetch(`${baseUrl}/`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.match(body.message, /Gestion des absences/i);
    });

    it('GET /api/health retourne status OK', async () => {
        const response = await fetch(`${baseUrl}/api/health`);
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(body.status, 'OK');
        assert.equal(body.message, 'Backend opérationnel');
    });

    it('GET /api/admin/users sans token retourne 401', async () => {
        const response = await fetch(`${baseUrl}/api/admin/users`);

        assert.equal(response.status, 401);
    });

    it('GET /api/admin/users avec un rôle ETUDIANT retourne 403', async () => {
        const token = jwt.sign({ id: 'etud1', roles: ['ETUDIANT'] }, process.env.JWT_SECRET);
        restoreUser = stubProperties(User, {
            findById: async () => ({ _id: 'etud1', roles: ['ETUDIANT'], actif: true })
        });

        const response = await fetch(`${baseUrl}/api/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        assert.equal(response.status, 403);
    });

    it('GET /api/admin/users avec un rôle ADMIN retourne 200 et la liste', async () => {
        const token = jwt.sign({ id: 'adm1', roles: ['ADMIN'] }, process.env.JWT_SECRET);
        restoreUser = stubProperties(User, {
            findById: async () => ({ _id: 'adm1', roles: ['ADMIN'], actif: true }),
            find: () => ({
                select: () => ({
                    sort: async () => [{ _id: 'adm1', email: 'admin@univ.dz', roles: ['ADMIN'] }]
                })
            })
        });

        const response = await fetch(`${baseUrl}/api/admin/users`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const body = await response.json();

        assert.equal(response.status, 200);
        assert.equal(Array.isArray(body), true);
        assert.equal(body.length, 1);
    });

    it('POST /api/auth/register avec mot de passe trop court retourne 400', async () => {
        const response = await fetch(`${baseUrl}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nom: 'Test',
                prenom: 'User',
                email: 'test@univ.dz',
                motDePasse: '123'
            })
        });

        assert.equal(response.status, 400);
    });

    it('GET /api/enseignant/profil sans token retourne 401', async () => {
        const response = await fetch(`${baseUrl}/api/enseignant/profil`);

        assert.equal(response.status, 401);
    });

    it('GET /api/enseignant/profil avec un rôle ETUDIANT retourne 403', async () => {
        const token = jwt.sign({ id: 'etud1', roles: ['ETUDIANT'] }, process.env.JWT_SECRET);
        restoreUser = stubProperties(User, {
            findById: async () => ({ _id: 'etud1', roles: ['ETUDIANT'], actif: true })
        });

        const response = await fetch(`${baseUrl}/api/enseignant/profil`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        assert.equal(response.status, 403);
    });
});
