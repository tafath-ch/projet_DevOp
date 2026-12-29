const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const emploiDuTempsSchema = new mongoose.Schema(
    {
        groupeId: { type: ObjectId, ref: 'Groupe', required: true },
        moduleId: { type: ObjectId, ref: 'Module', required: true },
        enseignantId: { type: ObjectId, ref: 'Enseignant', required: true },
        jour: { type: String, required: true },
        heureDebut: { type: String, required: true },
        heureFin: { type: String, required: true },
        salle: { type: String, required: true }
    },
    { collection: 'emplois_du_temps', versionKey: false }
);

module.exports = mongoose.model('EmploiDuTemps', emploiDuTempsSchema);