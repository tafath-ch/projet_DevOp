const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

// Photo de profil stockée dans la base (une seule par étudiant)
const photoProfilSchema = new mongoose.Schema(
    {
        etudiantId: { type: ObjectId, ref: 'Etudiant', required: true, unique: true },
        contentType: { type: String, required: true, enum: ['image/jpeg', 'image/png'] },
        data: { type: Buffer, required: true },
        taille: { type: Number, required: true },
        dateMiseAJour: { type: Date, default: Date.now }
    },
    { collection: 'photos_profil', versionKey: false }
);

module.exports = mongoose.model('PhotoProfil', photoProfilSchema);