const mongoose = require('mongoose');

const seanceSchema = new mongoose.Schema(
    {
        emploiDuTempsId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'EmploiDuTemps',
            required: true
        },
        groupeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Groupe',
            required: true
        },
        moduleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Module',
            required: true
        },
        enseignantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Enseignant',
            required: true
        },
        date: {
            type: Date,
            required: true
        },
        heureDebut: {
            type: String,
            required: true,
            trim: true
        },
        heureFin: {
            type: String,
            required: true,
            trim: true
        },
        salle: {
            type: String,
            required: true,
            trim: true
        },
        statut: {
            type: String,
            enum: ['PLANIFIEE', 'TERMINEE', 'ANNULEE'],
            default: 'PLANIFIEE'
        }
    },
    {
        collection: 'seances',
        versionKey: false
    }
);

module.exports = mongoose.model('Seance', seanceSchema);
