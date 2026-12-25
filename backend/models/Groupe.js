const mongoose = require('mongoose');

const groupeSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            trim: true
        },
        nom: {
            type: String,
            required: true,
            trim: true
        },
        niveau: {
            type: String,
            required: true,
            trim: true
        },
        specialite: {
            type: String,
            default: null,
            trim: true
        },
        anneeUniversitaire: {
            type: String,
            required: true,
            trim: true
        },
        effectif: {
            type: Number,
            default: 0
        }
    },
    {
        collection: 'groupes',
        versionKey: false
    }
);

module.exports = mongoose.model('Groupe', groupeSchema);
