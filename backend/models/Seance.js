const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const seanceSchema = new mongoose.Schema(
    {
        emploiDuTempsId: {
            type: ObjectId,
            ref: 'EmploiDuTemps',
            required: true
        },
        groupeId: {
            type: ObjectId,
            ref: 'Groupe',
            required: true
        },
        moduleId: {
            type: ObjectId,
            ref: 'Module',
            required: true
        },
        enseignantId: {
            type: ObjectId,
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
            required: true,
            default: 'PLANIFIEE'
        }
    },
    {
        collection: 'seances',
        versionKey: false
    }
);

module.exports = mongoose.model('Seance', seanceSchema);
