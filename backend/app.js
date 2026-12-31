const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const studentRoutes = require('./routes/studentRoutes');
const enseignantRoutes = require('./routes/enseignantRoutes');
const personnelRoutes = require('./routes/personnelRoutes');
const responsableRoutes = require('./routes/responsableRoutes');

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
app.use('/api/responsable', responsableRoutes);

module.exports = app;
