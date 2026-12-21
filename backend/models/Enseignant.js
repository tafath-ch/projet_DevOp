const mongoose = require('mongoose');

const enseignantSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        matriculeEnseignant: {
            type: String,
            required: true,
            trim: true
        },
        specialite: {
            type: String,
            required: true,
            trim: true
        },
        grade: {
            type: String,
            required: true,
            trim: true
        },
        departement: {
            type: String,
            required: true,
            trim: true
        },
        bureau: {
            type: String,
            default: null
        },
        dateRecrutement: {
            type: Date,
            default: Date.now
        },
        statut: {
            type: String,
            enum: ['ACTIF', 'INACTIF'],
            default: 'ACTIF'
        }
    },
    {
        collection: 'enseignants',
        versionKey: false
    }
);

module.exports = mongoose.model('Enseignant', enseignantSchema);
