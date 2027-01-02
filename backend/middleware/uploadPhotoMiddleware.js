const multer = require('multer');

const TYPES_ACCEPTES = ['image/jpeg', 'image/png'];

// Le fichier reste en mémoire : il est enregistré dans la base, pas sur le disque
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        if (TYPES_ACCEPTES.includes(file.mimetype)) return cb(null, true);
        cb(new Error('Format accepté : JPG ou PNG.'));
    }
});

// Renvoie les erreurs d'upload en JSON
const uploadPhoto = (req, res, next) => {
    upload.single('photo')(req, res, (err) => {
        if (!err) return next();
        const message = err.code === 'LIMIT_FILE_SIZE'
            ? 'Photo trop volumineuse (2 Mo maximum).'
            : err.message;
        return res.status(400).json({ message });
    });
};

module.exports = { uploadPhoto };