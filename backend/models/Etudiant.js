const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const etudiantSchema = new mongoose.Schema(
    {
        userId: {
            type: ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },
        matricule: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        dateNaissance: {
            type: Date,
            required: true
        },
        adresse: {
            type: String,
            required: true,
            trim: true
        },
        niveau: {
            type: String,
            required: true,
            trim: true
        },
        groupeId: {
            type: ObjectId,
            ref: 'Groupe',
            required: true
        },
        dateInscription: {
            type: Date,
            default: Date.now
        }
    },
    {
        collection: 'etudiants',
        versionKey: false
    }
);

module.exports = mongoose.model('Etudiant', etudiantSchema);
