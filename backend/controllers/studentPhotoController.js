const Etudiant = require('../models/Etudiant');
const PhotoProfil = require('../models/PhotoProfil');
const { detecterTypeImage } = require('../utils/imageType');

const erreurServeur = (res, contexte, error) => {
    console.error(contexte, error);
    return res.status(500).json({ message: 'Erreur interne du serveur.' });
};

const getEtudiant = (userId) => Etudiant.findOne({ userId });

// La photo n'est jamais publique : seul l'étudiant connecté peut voir la sienne
const getPhoto = async (req, res) => {
    try {
        const etudiant = await getEtudiant(req.user.id);
        const photo = etudiant && await PhotoProfil.findOne({ etudiantId: etudiant._id });
        if (!photo) {
            return res.status(404).json({ message: 'Aucune photo.' });
        }
        res.set({
            'Content-Type': photo.contentType,
            'Cache-Control': 'private, no-cache',
            'X-Content-Type-Options': 'nosniff'
        });
        return res.send(Buffer.from(photo.data));
    } catch (error) {
        return erreurServeur(res, 'Erreur getPhoto :', error);
    }
};

const updatePhoto = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Aucune photo reçue.' });
        }

        const type = detecterTypeImage(req.file.buffer);
        if (!type) {
            return res.status(400).json({ message: 'Le fichier n\'est pas une image valide.' });
        }

        const etudiant = await getEtudiant(req.user.id);
        if (!etudiant) {
            return res.status(404).json({ message: 'Profil étudiant introuvable.' });
        }

        // Crée la photo ou remplace l'ancienne
        await PhotoProfil.updateOne(
            { etudiantId: etudiant._id },
            {
                $set: {
                    contentType: type,
                    data: req.file.buffer,
                    taille: req.file.size,
                    dateMiseAJour: new Date()
                }
            },
            { upsert: true }
        );

        return res.json({ message: 'Photo mise à jour.' });
    } catch (error) {
        return erreurServeur(res, 'Erreur updatePhoto :', error);
    }
};

const deletePhoto = async (req, res) => {
    try {
        const etudiant = await getEtudiant(req.user.id);
        if (!etudiant) {
            return res.status(404).json({ message: 'Profil étudiant introuvable.' });
        }
        await PhotoProfil.deleteOne({ etudiantId: etudiant._id });
        return res.json({ message: 'Photo supprimée.' });
    } catch (error) {
        return erreurServeur(res, 'Erreur deletePhoto :', error);
    }
};

module.exports = { getPhoto, updatePhoto, deletePhoto };