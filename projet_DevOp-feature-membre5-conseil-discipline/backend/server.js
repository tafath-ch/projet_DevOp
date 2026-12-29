import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
dotenv.config();

const app = express();
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  const connected = mongoose.connection.readyState === 1;
  return res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'database_unavailable',
    database: connected ? 'connected' : 'disconnected'
  });
});

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true, trim: true },
  prenom: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  typeCompte: { type: String, enum: ['ETUDIANT', 'CONSEIL_RESPONSABLE'] },
  motDePasseHash: { type: String, required: true, select: false },
  telephone: { type: String, default: null },
  roles: {
    type: [String],
    enum: ['ADMIN', 'ENSEIGNANT', 'ETUDIANT', 'MEMBRE_CONSEIL', 'PERSONNEL_ADMINISTRATIF', 'RESPONSABLE_DEPARTEMENT'],
    required: true,
    default: ['ETUDIANT']
  },
  actif: { type: Boolean, default: true },
  dateCreation: { type: Date, default: Date.now }
}, { collection: 'utilisateurs', versionKey: false });
const User = mongoose.models.User || mongoose.model('User', userSchema);
const ConseilRespoUser = mongoose.models.ConseilRespoUser ||
  mongoose.model('ConseilRespoUser', userSchema.clone(), 'conseil_respo');

function databaseReady(res) {
  if (mongoose.connection.readyState === 1) return true;
  res.status(503).json({ message: 'La base de données est indisponible. Réessayez plus tard.' });
  return false;
}

function createToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({
    id: user._id.toString(),
    roles: user.roles,
    iat: issuedAt,
    exp: issuedAt + 86400
  })).toString('base64url');
  const input = `${header}.${payload}`;
  const signature = crypto.createHmac('sha256', process.env.JWT_SECRET).update(input).digest('base64url');
  return `${input}.${signature}`;
}

function verifyToken(token) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not configured.');
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const input = `${parts[0]}.${parts[1]}`;
  const expected = crypto.createHmac('sha256', process.env.JWT_SECRET).update(input).digest();
  const actual = Buffer.from(parts[2], 'base64url');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
}

app.post('/api/auth/register', async (req, res) => {
  if (!databaseReady(res)) return;
  const { nom, prenom, email, telephone, motDePasse, typeCompte = 'ETUDIANT' } = req.body;
  if (typeof nom !== 'string' || !nom.trim() ||
      typeof prenom !== 'string' || !prenom.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof motDePasse !== 'string' || !motDePasse) {
    return res.status(400).json({ message: 'Veuillez remplir tous les champs obligatoires.' });
  }
  if (!['ETUDIANT', 'CONSEIL_RESPONSABLE'].includes(typeCompte)) {
    return res.status(400).json({ message: 'Type de compte non autorisé.' });
  }
  if (typeof motDePasse !== 'string' || motDePasse.length < 8) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères.' });
  }
  try {
    const emailNormalise = email.trim().toLowerCase();
    if (await User.exists({ email: emailNormalise }) ||
        await ConseilRespoUser.exists({ email: emailNormalise })) {
      return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
    }
    const demandeConseilRespo = typeCompte === 'CONSEIL_RESPONSABLE';
    const Account = demandeConseilRespo ? ConseilRespoUser : User;
    const user = await Account.create({
      nom,
      prenom,
      email: emailNormalise,
      telephone: typeof telephone === 'string' ? telephone.trim() || null : null,
      motDePasseHash: await bcrypt.hash(motDePasse, 12),
      typeCompte,
      roles: demandeConseilRespo ? [] : ['ETUDIANT'],
      actif: !demandeConseilRespo
    });
    return res.status(201).json({
      message: demandeConseilRespo
        ? 'Demande enregistrée dans conseil_respo. Un administrateur doit approuver votre compte avant la connexion.'
        : 'Compte étudiant créé. Vous pouvez vous connecter.',
      utilisateur: { id: user._id.toString(), nom: user.nom, prenom: user.prenom, email: user.email, roles: user.roles }
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Cette adresse e-mail est déjà utilisée.' });
    console.error('Erreur inscription :', error);
    return res.status(500).json({ message: 'Erreur lors de l’inscription.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  if (!databaseReady(res)) return;
  const { email, motDePasse } = req.body;
  if (typeof email !== 'string' || !email.trim() || typeof motDePasse !== 'string' || !motDePasse) {
    return res.status(400).json({ message: 'Veuillez saisir votre e-mail et votre mot de passe.' });
  }
  try {
    const emailNormalise = email.trim().toLowerCase();
    const user = (await ConseilRespoUser.findOne({ email: emailNormalise }).select('+motDePasseHash')) ||
      await User.findOne({ email: emailNormalise }).select('+motDePasseHash');
    if (!user || !(await bcrypt.compare(motDePasse, user.motDePasseHash))) {
      return res.status(401).json({ message: 'E-mail ou mot de passe incorrect.' });
    }
    if (!user.actif) {
      return res.status(403).json({
        code: 'ACCOUNT_PENDING',
        message: 'Votre compte est bien enregistré dans conseil_respo. Il sera accessible après validation par un administrateur.'
      });
    }
    if (!user.roles?.length) {
      return res.status(403).json({ message: 'Un administrateur doit attribuer votre rôle avant la connexion.' });
    }
    return res.status(200).json({
      token: createToken(user),
      utilisateur: { id: user._id.toString(), nom: user.nom, prenom: user.prenom, email: user.email, roles: user.roles }
    });
  } catch (error) {
    console.error('Erreur connexion :', error);
    return res.status(500).json({ message: 'Erreur lors de la connexion.' });
  }
});

app.post('/api/auth/change-password', async (req, res) => {
  if (!databaseReady(res)) return;
  const authorization = req.headers.authorization || '';
  if (!authorization.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentification requise.' });
  }
  const { motDePasseActuel, nouveauMotDePasse } = req.body;
  if (typeof motDePasseActuel !== 'string' || !motDePasseActuel ||
      typeof nouveauMotDePasse !== 'string' || !nouveauMotDePasse) {
    return res.status(400).json({ message: 'Veuillez saisir votre mot de passe actuel et le nouveau.' });
  }
  if (typeof nouveauMotDePasse !== 'string' || nouveauMotDePasse.length < 8) {
    return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
  }
  try {
    const payload = verifyToken(authorization.slice(7));
    if (!payload?.id) return res.status(401).json({ message: 'Session invalide ou expirée. Reconnectez-vous.' });
    const user = (await ConseilRespoUser.findById(payload.id).select('+motDePasseHash')) ||
      await User.findById(payload.id).select('+motDePasseHash');
    if (!user || !user.actif) return res.status(401).json({ message: 'Compte introuvable ou désactivé.' });
    if (!(await bcrypt.compare(motDePasseActuel, user.motDePasseHash))) {
      return res.status(401).json({ message: 'Le mot de passe actuel est incorrect.' });
    }
    user.motDePasseHash = await bcrypt.hash(nouveauMotDePasse, 12);
    await user.save();
    return res.status(200).json({ message: 'Mot de passe modifié avec succès.' });
  } catch (error) {
    console.error('Erreur changement mot de passe :', error);
    return res.status(500).json({ message: 'Erreur lors de la modification du mot de passe.' });
  }
});

// Connexion MongoDB facultative au premier lancement.
// Ajoutez MONGO_URI dans le fichier .env pour activer la base.
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connecté'))
    .catch(err => console.error('Erreur MongoDB :', err.message));
}

app.get('/api/dossiers', (req, res) => {
  res.json({ message: 'Route dossiers prête. Prochaine étape : créer le modèle Mongoose.', data: [] });
});

// Les tests importent l'application sans ouvrir le port.
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Backend démarré : http://localhost:${PORT}`));
}

export default app;
