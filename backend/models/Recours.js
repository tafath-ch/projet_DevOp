const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const recoursSchema = new mongoose.Schema(
    {
        decisionId: { type: ObjectId, ref: 'Decision', required: true, index: true },
        etudiantId: { type: ObjectId, ref: 'Etudiant', required: true },
        motif: { type: String, required: true, trim: true },
        dateDepot: { type: Date, default: Date.now },
        statut: { type: String, required: true, default: 'DEPOSE' },
        reponse: { type: String, default: null },
        traitePar: { type: ObjectId, ref: 'User', default: null },
        dateTraitement: { type: Date, default: null }
    },
    { collection: 'recours', versionKey: false }
);

module.exports = mongoose.model('Recours', recoursSchema);