const mongoose = require('mongoose');

const absenceSchema = new mongoose.Schema(
    {
        etudiantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Etudiant',
            required: true
        },
        seanceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Seance',
            required: true
        },
        date: {
            type: Date,
            required: true
        },
        statut: {
            type: String,
            enum: ['PRESENT', 'ABSENT', 'RETARD', 'JUSTIFIE'],
            required: true
        },
        remarque: {
            type: String,
            default: null
        },
        saisiPar: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        dateSaisie: {
            type: Date,
            default: Date.now
        }
    },
    {
        collection: 'absences',
        versionKey: false
    }
);

module.exports = mongoose.model('Absence', absenceSchema);
