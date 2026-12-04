
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        nom: {
            type: String,
            required: true,
            trim: true
        },

        prenom: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        motDePasseHash: {
            type: String,
            required: true,
            select: false
        },

        telephone: {
            type: String,
            default: null
        },

        roles: {
            type: [{
                type: String,
                enum: [
                    'ADMIN',
                    'ENSEIGNANT',
                    'ETUDIANT',
                    'MEMBRE_CONSEIL',
                    'PERSONNEL_ADMINISTRATIF',
                    'RESPONSABLE_DEPARTEMENT'
                ]
            }],
            required: true,
            validate: {
                validator: roles => roles.length > 0,
                message: 'Un utilisateur doit avoir au moins un rôle.'
            }
        },

        actif: {
            type: Boolean,
            default: true
        },

        dateCreation: {
            type: Date,
            default: Date.now
        },

        derniereConnexion: {
            type: Date,
            default: null
        }
    },
    {
        collection: 'utilisateurs',
        versionKey: false
    }
);

module.exports = mongoose.model('User', userSchema);
