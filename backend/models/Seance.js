const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const seanceSchema = new mongoose.Schema(
    {
        emploiDuTempsId: { type: ObjectId, ref: 'EmploiDuTemps', required: true },
        groupeId: { type: ObjectId, ref: 'Groupe', required: true },
        moduleId: { type: ObjectId, ref: 'Module', required: true },
        enseignantId: { type: ObjectId, ref: 'Enseignant', required: true },
        date: { type: Date, required: true },
        heureDebut: { type: String, required: true },
        heureFin: { type: String, required: true },
        salle: { type: String, required: true },
        statut: {
            type: String,
            enum: ['PLANIFIEE', 'TERMINEE', 'ANNULEE'],
            required: true
        }
    },
    { collection: 'seances', versionKey: false }
);

module.exports = mongoose.model('Seance', seanceSchema);