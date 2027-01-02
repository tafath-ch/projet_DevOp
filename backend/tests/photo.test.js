const request = require('supertest');
const app = require('../app');

describe('Photo de profil : accès protégé', () => {
    test('GET sans token répond 401', async () => {
        const res = await request(app).get('/api/student/profile/photo');
        expect(res.status).toBe(401);
    });

    test('PUT sans token répond 401', async () => {
        const res = await request(app).put('/api/student/profile/photo');
        expect(res.status).toBe(401);
    });

    test('DELETE sans token répond 401', async () => {
        const res = await request(app).delete('/api/student/profile/photo');
        expect(res.status).toBe(401);
    });
});