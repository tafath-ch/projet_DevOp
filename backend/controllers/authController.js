
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Inscription
const register = async (req, res) => {
    try {
        const {
            nom,
            prenom,
            email,
            motDePasse,
            telephone,
            roles
        } = req.body;

        if (!nom || !prenom || !email || !motDePasse) {
            return res.status(400).json({
                message: 'Veuillez remplir tous les champs obligatoires.'
            });
        }

        if (motDePasse.length < 8) {
            return res.status(400).json({
                message: 'Le mot de passe doit contenir au moins 8 caractères.'
            });
        }

        const emailNormalise = email.trim().toLowerCase();

        const utilisateurExistant = await User.findOne({
            email: emailNormalise
        });

        if (utilisateurExistant) {
            return res.status(409).json({
                message: 'Cette adresse e-mail est déjà utilisée.'
            });
        }

        const motDePasseHash = await bcrypt.hash(motDePasse, 12);

        // Le rôle étudiant est attribué par défaut.
        // Les rôles privilégiés ne sont pas attribuables librement.
        const nouvelUtilisateur = await User.create({
            nom,
            prenom,
            email: emailNormalise,
            motDePasseHash,
            telephone,
            roles: ['ETUDIANT']
        });

        return res.status(201).json({
            message: 'Inscription réussie.',
            utilisateur: {
                id: nouvelUtilisateur._id,
                nom: nouvelUtilisateur.nom,
                prenom: nouvelUtilisateur.prenom,
                email: nouvelUtilisateur.email,
                roles: nouvelUtilisateur.roles
            }
        });

    } catch (error) {
        console.error('Erreur inscription :', error);

        return res.status(500).json({
            message: 'Erreur lors de l’inscription.'
        });
    }
};

// Connexion
const login = async (req, res) => {
    try {
        const { email, motDePasse } = req.body;

        if (!email || !motDePasse) {
            return res.status(400).json({
                message: 'Veuillez saisir votre e-mail et votre mot de passe.'
            });
        }

        const utilisateur = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+motDePasseHash');

        if (!utilisateur || !utilisateur.actif) {
            return res.status(401).json({
                message: 'E-mail ou mot de passe incorrect.'
            });
        }

        const motDePasseValide = await bcrypt.compare(
            motDePasse,
            utilisateur.motDePasseHash
        );

        if (!motDePasseValide) {
            return res.status(401).json({
                message: 'E-mail ou mot de passe incorrect.'
            });
        }

        utilisateur.derniereConnexion = new Date();
        await utilisateur.save();

        const token = jwt.sign(
            {
                id: utilisateur._id,
                roles: utilisateur.roles
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        return res.status(200).json({
            message: 'Connexion réussie.',
            token,
            utilisateur: {
                id: utilisateur._id,
                nom: utilisateur.nom,
                prenom: utilisateur.prenom,
                email: utilisateur.email,
                roles: utilisateur.roles
            }
        });

    } catch (error) {
        console.error('Erreur connexion :', error);

        return res.status(500).json({
            message: 'Erreur lors de la connexion.'
        });
    }
};

module.exports = {
    register,
    login
};
