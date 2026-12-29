import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

// Utilisez une base réservée aux tests : ne pointez jamais vers vos vraies données.
const DB = process.env.MONGO_TEST_URI || '';
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = DB;
process.env.JWT_SECRET = 'secret-de-test';

const { default: app } = await import('../server.js');
const { default: mongoose } = await import('mongoose');
let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
  if (DB) await mongoose.connection.asPromise();
});

after(async () => {
  server.close();
  await mongoose.disconnect();
});

async function call(path, body, token) {
  const response = await fetch(`${base}${path}`, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body)
  });
  return { status: response.status, data: await response.json() };
}

test('route dossiers', async () => {
  const { status, data } = await call('/dossiers');
  assert.equal(status, 200);
  assert.deepEqual(data.data, []);
});

test('sans base : réponses 503', { skip: Boolean(DB) }, async () => {
  assert.equal((await call('/health')).status, 503);
  assert.equal((await call('/auth/login', {})).status, 503);
});

test('inscription, approbation, connexion, mot de passe', { skip: !DB }, async () => {
  const email = `test-${Date.now()}@example.edu`;
  const account = { nom: 'Test', prenom: 'Membre', email, motDePasse: 'motdepasse1', typeCompte: 'CONSEIL_RESPONSABLE' };
  const accounts = mongoose.connection.collection('conseil_respo');
  try {
    assert.equal((await call('/health')).status, 200);
    assert.equal((await call('/auth/register', {})).status, 400);
    assert.equal((await call('/auth/register', account)).status, 201);
    assert.equal((await call('/auth/register', account)).status, 409);
    const pending = await call('/auth/login', account);
    assert.equal(pending.data.code, 'ACCOUNT_PENDING');

    await accounts.updateOne({ email }, { $set: { actif: true, roles: ['MEMBRE_CONSEIL'] } });
    const login = await call('/auth/login', account);
    assert.equal(login.status, 200);

    const change = { motDePasseActuel: 'motdepasse1', nouveauMotDePasse: 'motdepasse2' };
    assert.equal((await call('/auth/change-password', change, 'faux.jeton.ici')).status, 401);
    assert.equal((await call('/auth/change-password', change, login.data.token)).status, 200);
    assert.equal((await call('/auth/login', { email, motDePasse: 'motdepasse2' })).status, 200);
  } finally {
    await accounts.deleteMany({ email });
  }
});
