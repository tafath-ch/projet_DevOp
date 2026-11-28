const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const dossierSchema = new mongoose.Schema(
    {
        etudiantId: { type: ObjectId, ref: 'Etudiant', required: true, index: true },
        referenceDossier: { type: String, required: true },
        signalementIds: { type: [ObjectId], default: [] },
        dateCreation: { type: Date, default: Date.now },
        statut: {
            type: String,
            enum: ['SIGNALE', 'EN_COURS_INVESTIGATION', 'CONVOQUE', 'JUGE', 'CLOTURE'],
            required: true
        },
        responsableId: { type: ObjectId, ref: 'User', required: true },
        observations: { type: String, default: null },
        dateCloture: { type: Date, default: null }
    },
    { collection: 'dossiers_disciplinaires', versionKey: false }
);

module.exports = mongoose.model('DossierDisciplinaire', dossierSchema);