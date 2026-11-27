const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const decisionSchema = new mongoose.Schema(
    {
        dossierId: { type: ObjectId, ref: 'DossierDisciplinaire', required: true, index: true },
        seanceConseilId: { type: ObjectId, required: true },
        type: { type: String, required: true },
        description: { type: String, required: true },
        dateDecision: { type: Date, required: true },
        valideePar: { type: ObjectId, ref: 'User', required: true },
        statut: { type: String, required: true }
    },
    { collection: 'decisions', versionKey: false }
);

module.exports = mongoose.model('Decision', decisionSchema);