require('dotenv').config();

const adminRoutes = require('./routes/adminRoutes');
const enseignantRoutes = require('./routes/enseignantRoutes');
const personnelRoutes = require('./routes/personnelRoutes');
const studentRoutes = require('./routes/studentRoutes');
const authRoutes = require('./routes/authRoutes');
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

// Route d'accueil
app.get('/', (req, res) => {
    res.json({
        message: 'API Gestion des absences et conseil de discipline'
    });
});

// Route de test
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Backend opérationnel'
    });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/enseignant', enseignantRoutes);
app.use('/api/personnel', personnelRoutes);

// Démarrage du serveur
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Serveur démarré sur http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Erreur de démarrage :', error.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = app;
