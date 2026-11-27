import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'API Projet DevOp opérationnelle' }));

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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend démarré : http://localhost:${PORT}`));
