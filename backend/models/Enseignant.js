const mongoose = require('mongoose');

const enseignantSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        matriculeEnseignant: { type: String, required: true },
        specialite: { type: String, required: true },
        grade: { type: String, required: true },
        departement: { type: String, required: true },
        bureau: { type: String, default: null },
        dateRecrutement: { type: Date },
        statut: { type: String, enum: ['ACTIF', 'INACTIF'] }
    },
    { collection: 'enseignants', versionKey: false }
);

module.exports = mongoose.model('Enseignant', enseignantSchema);