const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const convocationSchema = new mongoose.Schema(
    {
        dossierId: { type: ObjectId, ref: 'DossierDisciplinaire', required: true, index: true },
        destinataireId: { type: ObjectId, ref: 'User', required: true },
        typeDestinataire: { type: String, required: true },
        dateEnvoi: { type: Date, default: Date.now },
        dateConvocation: { type: Date, required: true },
        lieu: { type: String, required: true },
        statut: { type: String, required: true }
    },
    { collection: 'convocations', versionKey: false }
);

module.exports = mongoose.model('Convocation', convocationSchema);