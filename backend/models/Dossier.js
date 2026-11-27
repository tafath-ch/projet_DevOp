const mongoose = require('mongoose');

const dossierSchema = new mongoose.Schema(
    {
        etudiant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        statut: {
            type: String,
            enum: ['signalé', 'instruit', 'convoqué', 'jugé', 'clos'],
            default: 'signalé'
        },
        convocation: {
            date: Date,
            heure: String,
            salle: String,
            motif: String
        },
        decision: {
            texte: String,
            sanction: String,
            date: Date
        },
        recours: {
            texte: String,
            date: Date,
            etat: { type: String, enum: ['déposé', 'accepté', 'rejeté'] }
        }
    },
    { collection: 'dossiers', timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Dossier', dossierSchema);