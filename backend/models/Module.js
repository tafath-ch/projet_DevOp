const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema(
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
        description: {
            type: String,
            default: null
        },
        coefficient: {
            type: Number,
            required: true
        },
        volumeHoraire: {
            type: Number,
            required: true
        },
        niveau: {
            type: String,
            required: true,
            trim: true
        },
        semestre: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        collection: 'modules',
        versionKey: false
    }
);

module.exports = mongoose.model('Module', moduleSchema);
