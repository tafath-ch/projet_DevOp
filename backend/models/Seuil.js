const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const seuilSchema = new mongoose.Schema(
    {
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
