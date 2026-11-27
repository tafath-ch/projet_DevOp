const mongoose = require('mongoose');

const justificatifSchema = new mongoose.Schema(
    {
        motif: { type: String, required: true, trim: true, minlength: 10 },
        fichier: { type: String, required: true },
        etat: {
            type: String,
            enum: ['en attente', 'acceptée', 'refusée'],
            default: 'en attente'
        },
        motifRefus: { type: String, default: null },
        deposeLe: { type: Date, default: Date.now }
    },
    { _id: false }
);

const absenceSchema = new mongoose.Schema(
    {
        etudiant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        date: { type: Date, required: true },
        module: { type: String, required: true, trim: true },
        enseignant: { type: String, required: true, trim: true },
        statut: {
            type: String,
            enum: ['présent', 'absent', 'retard', 'justifié'],
            required: true
        },
        justificatif: { type: justificatifSchema, default: undefined }
    },
    { collection: 'absences', timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Absence', absenceSchema);