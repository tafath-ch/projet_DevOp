const adminRoutes = require('./routes/adminRoutes');
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');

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

// Routes d'authentification
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);

module.exports = app;
