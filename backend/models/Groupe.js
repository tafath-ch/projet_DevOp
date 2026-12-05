const mongoose = require('mongoose');

const groupeSchema = new mongoose.Schema(
    {
        code: { type: String, required: true, trim: true },
        nom: { type: String, required: true, trim: true },
        niveau: { type: String, required: true, trim: true },
        specialite: { type: String, trim: true },
        anneeUniversitaire: { type: String, required: true },
        effectif: { type: Number }
    },
    { collection: 'groupes', versionKey: false }
);

module.exports = mongoose.model('Groupe', groupeSchema);