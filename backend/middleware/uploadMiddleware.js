const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');

const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXTENSIONS = {
    'application/pdf': '.pdf',
    'image/jpeg': '.jpg',
    'image/png': '.png'
};

const upload = multer({
    storage: multer.diskStorage({
        destination: UPLOAD_DIR,
        filename: (req, file, cb) =>
            cb(null, crypto.randomUUID() + EXTENSIONS[file.mimetype])
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (EXTENSIONS[file.mimetype]) return cb(null, true);
        cb(new Error('Format accepté : PDF, JPG ou PNG.'));
    }
});

// Renvoie les erreurs d'upload en JSON au lieu d'une page d'erreur
const uploadJustificatif = (req, res, next) => {
    upload.single('fichier')(req, res, (err) => {
        if (!err) return next();
        const message = err.code === 'LIMIT_FILE_SIZE'
            ? 'Fichier trop volumineux (2 Mo maximum).'
            : err.message;
        return res.status(400).json({ message });
    });
};

// Upload multiple de pièces jointes (signalements disciplinaires)
const uploadPiecesJointes = (req, res, next) => {
    upload.array('fichiers', 5)(req, res, (err) => {
        if (!err) return next();
        const message = err.code === 'LIMIT_FILE_SIZE'
            ? 'Fichier trop volumineux (2 Mo maximum par fichier).'
            : err.message;
        return res.status(400).json({ message });
    });
};

module.exports = { uploadJustificatif, uploadPiecesJointes, UPLOAD_DIR };