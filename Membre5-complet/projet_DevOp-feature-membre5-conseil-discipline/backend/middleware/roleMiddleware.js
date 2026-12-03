
const authorizeRoles = (...rolesAutorises) => {
    return (req, res, next) => {
        if (!req.user || !req.user.roles) {
            return res.status(401).json({
                message: 'Authentification requise.'
            });
        }

        const autorise = rolesAutorises.some(role =>
            req.user.roles.includes(role)
        );

        if (!autorise) {
            return res.status(403).json({
                message: 'Accès interdit. Droits administrateur requis.'
            });
        }

        next();
    };
};

module.exports = authorizeRoles;

