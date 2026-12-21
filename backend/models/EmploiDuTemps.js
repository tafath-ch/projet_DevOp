const mongoose = require('mongoose');

const emploiDuTempsSchema = new mongoose.Schema(
    {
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
        jour: {
            type: String,
            required: true,
            trim: true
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
        }
    },
    {
        collection: 'emplois_du_temps',
        versionKey: false
    }
);

module.exports = mongoose.model('EmploiDuTemps', emploiDuTempsSchema);
