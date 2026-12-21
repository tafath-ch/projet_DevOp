const mongoose = require('mongoose');

const signalementSchema = new mongoose.Schema(
    {
        etudiantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Etudiant',
            required: true
        },
        signalePar: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        motif: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true,
            trim: true
        },
        dateSignalement: {
            type: Date,
            default: Date.now
        },
        niveauGravite: {
            type: String,
            enum: ['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE'],
            required: true,
            default: 'MOYEN'
        },
        dossierId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'DossierDisciplinaire',
            default: null
        },
        piecesJointes: {
            type: [String],
            default: []
        }
    },
    {
        collection: 'signalements',
        versionKey: false
    }
);

module.exports = mongoose.model('Signalement', signalementSchema);
