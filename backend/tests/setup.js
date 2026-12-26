process.env.JWT_SECRET = process.env.JWT_SECRET || 'secret-de-test';

// Aucune base de données dans les tests : on évite la création d'index
const mongoose = require('mongoose');
mongoose.set('autoIndex', false);
mongoose.set('autoCreate', false);