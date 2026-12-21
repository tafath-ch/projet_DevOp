const mongoose = require('mongoose');

const seuilSchema = new mongoose.Schema(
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
        nombreAbsencesMax: {
            type: Number,
            required: true,
            min: 1
        },
        periode: {
            type: String,
            required: true,
            default: 'SEMESTRE'
        },
        actif: {
            type: Boolean,
            default: true
        },
        dateModification: {
            type: Date,
            default: Date.now
        }
    },
    {
        collection: 'seuils',
        versionKey: false
    }
);

module.exports = mongoose.model('Seuil', seuilSchema);
