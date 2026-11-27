const mongoose = require('mongoose');

const etudiantSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        matricule: { type: String, required: true, unique: true, trim: true },
        filiere: { type: String, default: null, trim: true },
        niveau: { type: String, default: null, trim: true },
        groupe: { type: String, default: null, trim: true }
    },
    { collection: 'etudiants', versionKey: false }
);

module.exports = mongoose.model('Etudiant', etudiantSchema);