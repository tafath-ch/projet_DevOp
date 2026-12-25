const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const justificatifSchema = new mongoose.Schema(
    {
        absenceId: { type: ObjectId, ref: 'Absence', required: true, index: true },
        etudiantId: { type: ObjectId, ref: 'Etudiant', required: true },
        motif: { type: String, trim: true },
        fichier: { type: String, required: true },
        nomFichier: { type: String, required: true },
        typeFichier: { type: String, required: true },
        dateDepot: { type: Date, default: Date.now },
        statut: {
            type: String,
            enum: ['EN_ATTENTE', 'ACCEPTE', 'REFUSE'],
            default: 'EN_ATTENTE'
        },
        motifRefus: { type: String, default: null },
        traitePar: { type: ObjectId, ref: 'User', default: null },
        dateTraitement: { type: Date, default: null }
    },
    { collection: 'justificatifs', versionKey: false }
);

module.exports = mongoose.model('Justificatif', justificatifSchema);