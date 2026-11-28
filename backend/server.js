import 'dotenv/config';
import bcrypt from 'bcryptjs';
import cors from 'cors';
import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

const disciplineCollections = [
  'signalements',
  'dossiers_disciplinaires',
  'pieces_jointes',
  'convocations',
  'seances_conseil',
  'participations_conseil',
  'votes',
  'decisions',
  'sanctions',
  'recours',
  'archives',
  'historiques_dossiers'
];
const administrativeCollections = ['justificatifs', 'seuils'];
const allPortalCollections = [...disciplineCollections, ...administrativeCollections];
const dateFields = new Set([
  'date', 'dateAction', 'dateAjout', 'dateArchivage', 'dateCloture',
  'dateConfirmation', 'dateCreation', 'dateDebut', 'dateDecision',
  'dateDepot', 'dateEnvoi', 'dateFin', 'dateInscription', 'dateModification', 'dateNaissance',
  'dateRecrutement', 'dateSaisie', 'dateSignalement', 'dateTraitement',
  'dateVote', 'dateConvocation', 'derniereConnexion'
]);
const referenceOptions = new Set([
  'absences', 'decisions', 'dossiers_disciplinaires', 'etudiants', 'signalements',
  'groupes', 'modules', 'seances_conseil', 'utilisateurs'
]);

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  motDePasseHash: { type: String, required: true, select: false },
  telephone: { type: String, default: null },
  roles: { type: [String], required: true },
  actif: { type: Boolean, default: true },
  dateCreation: { type: Date, default: Date.now },
  derniereConnexion: { type: Date, default: null }
}, { collection: 'utilisateurs', versionKey: false });
const User = mongoose.models.PortalUser || mongoose.model('PortalUser', userSchema);

class RequestValidationError extends Error {}

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origine non autorisée.'));
  }
}));
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => res.json({
  status: 'ok',
  database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
}));

const requireDatabase = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'La base de données MongoDB est indisponible.' });
  }
  return next();
};

const authenticate = async (req, res, next) => {
  const token = req.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentification requise.' });
  if (!process.env.JWT_SECRET) {
    return res.status(503).json({ message: 'JWT_SECRET doit être configuré côté serveur.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('nom prenom email roles actif');
    if (!user || !user.actif) {
      return res.status(401).json({ message: 'Compte introuvable ou désactivé.' });
    }
    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Session invalide ou expirée. Veuillez vous reconnecter.' });
    }
    return next(error);
  }
};

const hasAnyRole = (...roles) => (req, res, next) => {
  if (!req.user.roles.some((role) => roles.includes(role))) {
    return res.status(403).json({ message: 'Vous n’avez pas les droits pour accéder à cette ressource.' });
  }
  return next();
};
const isAdministrator = (req) => req.user.roles.includes('ADMIN');
const canAccessCollection = (req, collection) => (
  isAdministrator(req) ||
  (disciplineCollections.includes(collection) &&
    req.user.roles.some((role) => ['MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'].includes(role))) ||
  (administrativeCollections.includes(collection) &&
    req.user.roles.some((role) => ['RESPONSABLE_DEPARTEMENT', 'MEMBRE_CONSEIL'].includes(role)))
);

function castRecord(value, key = '') {
  if (Array.isArray(value)) return value.map((item) => castRecord(item, key));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [
      childKey,
      castRecord(childValue, childKey)
    ]));
  }
  if (key === 'nombreAbsencesMax') {
    const number = Number(value);
    if (value === '' || value === null || value === undefined ||
        !Number.isInteger(number) || number < 0 || number > 2147483647) {
      throw new RequestValidationError('Le nombre maximal d’absences doit être un entier positif.');
    }
    return new mongoose.mongo.Int32(number);
  }
  if (typeof value !== 'string' || value === '') return value;
  if (dateFields.has(key) && !Number.isNaN(Date.parse(value))) return new Date(value);
  if ((key.endsWith('Id') || key.endsWith('Ids')) && mongoose.isValidObjectId(value)) {
    return new mongoose.Types.ObjectId(value);
  }
  return value;
}

function cleanRecord(record) {
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    throw new Error('Le corps de la requête doit être un objet.');
  }
  const clean = { ...record };
  delete clean._id;
  delete clean.__v;
  delete clean._seed;
  for (const key of Object.keys(clean)) {
    if (key.startsWith('$') || key.includes('.')) {
      throw new Error('Le nom d’un champ contient des caractères interdits.');
    }
  }
  return castRecord(clean);
}

function databaseError(res, error) {
  if (error instanceof RequestValidationError) {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === 'ValidationError' || error.name === 'StrictModeError' ||
      error.code === 121 || error.code === 11000 || error instanceof SyntaxError) {
    return res.status(error.code === 11000 ? 409 : 400).json({
      message: error.code === 11000 ? 'Cette valeur existe déjà.' : error.message
    });
  }
  console.error('Erreur API :', error);
  return res.status(500).json({ message: 'Une erreur est survenue pendant le traitement de la demande.' });
}

app.post('/api/auth/register', requireDatabase, async (req, res) => {
  try {
    const { nom, prenom, email, motDePasse, telephone } = req.body;
    if (!nom?.trim() || !prenom?.trim() || !email?.trim() || !motDePasse) {
      return res.status(400).json({ message: 'Nom, prénom, e-mail et mot de passe sont obligatoires.' });
    }
    if (motDePasse.length < 8) {
      return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères.' });
    }
    const user = await User.create({
      nom: nom.trim(),
      prenom: prenom.trim(),
      email: email.trim().toLowerCase(),
      motDePasseHash: await bcrypt.hash(motDePasse, 12),
      telephone,
      roles: ['ETUDIANT']
    });
    return res.status(201).json({
      message: 'Inscription réussie.',
      utilisateur: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, roles: user.roles }
    });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.post('/api/auth/login', requireDatabase, async (req, res) => {
  try {
    const { email, motDePasse } = req.body;
    if (!email || !motDePasse) {
      return res.status(400).json({ message: 'Veuillez saisir votre e-mail et votre mot de passe.' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+motDePasseHash');
    if (!user || !user.actif || !(await bcrypt.compare(motDePasse, user.motDePasseHash))) {
      return res.status(401).json({ message: 'E-mail ou mot de passe incorrect.' });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(503).json({ message: 'JWT_SECRET doit être configuré côté serveur.' });
    }
    user.derniereConnexion = new Date();
    await user.save();
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    });
    return res.json({
      token,
      utilisateur: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, roles: user.roles }
    });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.get('/api/portal/summary', requireDatabase, authenticate, async (req, res) => {
  if (!req.user.roles.some((role) => ['ADMIN', 'MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'].includes(role))) {
    return res.status(403).json({ message: 'Vous n’avez pas les droits pour consulter les indicateurs.' });
  }
  try {
    const collections = [
      ...disciplineCollections,
      ...administrativeCollections,
      'absences', 'etudiants', 'enseignants', 'groupes',
      'personnels_administration', 'seances'
    ];
    const counts = await Promise.all(collections.map(async (name) => {
      const canCount = disciplineCollections.includes(name)
        ? (isAdministrator(req) || req.user.roles.some((role) => ['MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'].includes(role)))
        : (isAdministrator(req) || req.user.roles.some((role) => ['RESPONSABLE_DEPARTEMENT', 'MEMBRE_CONSEIL'].includes(role)));
      return [name, canCount ? await mongoose.connection.db.collection(name).countDocuments() : null];
    }));
    return res.json({ data: Object.fromEntries(counts) });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.get('/api/portal/directory', requireDatabase, authenticate,
  hasAnyRole('ADMIN', 'RESPONSABLE_DEPARTEMENT', 'MEMBRE_CONSEIL'), async (_req, res) => {
    try {
      const users = await User.find({ roles: { $in: ['ENSEIGNANT', 'PERSONNEL_ADMINISTRATIF', 'RESPONSABLE_DEPARTEMENT', 'MEMBRE_CONSEIL'] } })
        .select('nom prenom email telephone roles actif')
        .sort({ nom: 1, prenom: 1 })
        .lean();
      return res.json({ data: users });
    } catch (error) {
      return databaseError(res, error);
    }
  }
);

app.get('/api/portal/options/:collection', requireDatabase, authenticate, async (req, res) => {
  const { collection } = req.params;
  if (!referenceOptions.has(collection)) return res.status(404).json({ message: 'Référentiel introuvable.' });
  const departmentReferences = ['absences', 'groupes', 'modules'];
  const councilReferences = ['decisions', 'dossiers_disciplinaires', 'seances_conseil', 'signalements'];
  const canAccessCouncilReferences = req.user.roles.some((role) =>
    ['ADMIN', 'MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'].includes(role)
  );
  const canAccessDepartmentReferences = req.user.roles.some((role) =>
    ['ADMIN', 'RESPONSABLE_DEPARTEMENT', 'MEMBRE_CONSEIL'].includes(role)
  );
  const canReadReference = isAdministrator(req) ||
    (departmentReferences.includes(collection) && canAccessDepartmentReferences) ||
    (councilReferences.includes(collection) && canAccessCouncilReferences) ||
    (collection === 'etudiants' && req.user.roles.some((role) => ['MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'].includes(role))) ||
    (collection === 'utilisateurs' && req.user.roles.some((role) => ['MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'].includes(role)));
  if (!canReadReference) {
    return res.status(403).json({ message: 'Accès interdit à ce référentiel.' });
  }
  try {
    const rows = collection === 'utilisateurs'
      ? await User.find({ roles: { $in: ['ADMIN', 'ENSEIGNANT', 'MEMBRE_CONSEIL', 'RESPONSABLE_DEPARTEMENT'] } })
        .select('nom prenom roles')
        .limit(500)
        .lean()
      : await mongoose.connection.db.collection(collection)
        .find({}, { projection: { motDePasseHash: 0 } })
        .limit(500)
        .toArray();
    const data = rows.map((row) => {
      const display = [row.prenom, row.nom].filter(Boolean).join(' ') ||
        row.referenceDossier || row.matricule || row.nom || row.titre ||
        row.code || row.email || row.action || row._id.toString();
      return { value: row._id.toString(), label: String(display) };
    });
    return res.json({ data });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.get('/api/portal/:collection', requireDatabase, authenticate, async (req, res) => {
  const { collection } = req.params;
  if (!allPortalCollections.includes(collection)) return res.status(404).json({ message: 'Cette interface n’existe pas.' });
  if (!canAccessCollection(req, collection)) return res.status(403).json({ message: 'Accès interdit à cette interface.' });
  try {
    const rows = await mongoose.connection.db.collection(collection)
      .find({})
      .sort({ dateCreation: -1, dateSignalement: -1, _id: -1 })
      .limit(500)
      .toArray();
    return res.json({ data: rows });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.post('/api/portal/:collection', requireDatabase, authenticate, async (req, res) => {
  const { collection } = req.params;
  if (!allPortalCollections.includes(collection)) return res.status(404).json({ message: 'Cette interface n’existe pas.' });
  if (!canAccessCollection(req, collection)) return res.status(403).json({ message: 'Accès interdit à cette interface.' });
  try {
    const record = cleanRecord(req.body);
    const automaticDates = {
      dossiers_disciplinaires: ['dateCreation'],
      pieces_jointes: ['dateAjout'],
      convocations: ['dateEnvoi'],
      justificatifs: ['dateDepot'],
      seuils: ['dateModification']
    };
    for (const field of automaticDates[collection] || []) {
      if (!record[field]) record[field] = new Date();
    }
    const result = await mongoose.connection.db.collection(collection).insertOne(record);
    const created = await mongoose.connection.db.collection(collection).findOne({ _id: result.insertedId });
    return res.status(201).json({ data: created });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.patch('/api/portal/:collection/:id', requireDatabase, authenticate, async (req, res) => {
  const { collection, id } = req.params;
  if (!allPortalCollections.includes(collection)) return res.status(404).json({ message: 'Cette interface n’existe pas.' });
  if (!canAccessCollection(req, collection)) return res.status(403).json({ message: 'Accès interdit à cette interface.' });
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: 'Identifiant invalide.' });
  try {
    const updates = cleanRecord(req.body);
    if (!Object.keys(updates).length) return res.status(400).json({ message: 'Aucune modification à enregistrer.' });
    if (collection === 'seuils') updates.dateModification = new Date();
    const records = mongoose.connection.db.collection(collection);
    const result = await records.updateOne(
      { _id: new mongoose.Types.ObjectId(id) },
      { $set: updates }
    );
    if (!result.matchedCount) return res.status(404).json({ message: 'Enregistrement introuvable.' });
    return res.json({ data: await records.findOne({ _id: new mongoose.Types.ObjectId(id) }) });
  } catch (error) {
    return databaseError(res, error);
  }
});

app.use((error, _req, res, _next) => {
  if (error.message === 'Origine non autorisée.') {
    return res.status(403).json({ message: error.message });
  }
  console.error('Erreur serveur :', error);
  return res.status(500).json({ message: 'Erreur interne du serveur.' });
});

async function start() {
  if (process.env.MONGODB_URI || process.env.MONGO_URI) {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    await mongoose.connect(uri);
    console.log('MongoDB connecté');
  } else {
    console.warn('MongoDB non configuré : définir MONGODB_URI pour activer les interfaces.');
  }
  app.listen(PORT, () => console.log(`Backend démarré : http://localhost:${PORT}`));
}

start().catch((error) => {
  console.error('Impossible de démarrer le backend :', error.message);
  process.exitCode = 1;
});
