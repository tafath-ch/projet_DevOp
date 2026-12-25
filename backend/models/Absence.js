const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const absenceSchema = new mongoose.Schema(
    {
        etudiantId: {
            type: ObjectId,
            ref: 'Etudiant',
            required: true,
            index: true
        },
        seanceId: {
            type: ObjectId,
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
            type: ObjectId,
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
