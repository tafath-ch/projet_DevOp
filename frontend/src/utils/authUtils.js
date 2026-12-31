/**
 * Utilitaires partagés d'authentification, de contrôle d'accès et de validation côté client.
 */

export function parseStoredUser(rawUser) {
    if (!rawUser) {
        return null;
    }

    try {
        const parsed = JSON.parse(rawUser);
        return parsed && typeof parsed === "object" ? parsed : null;
    } catch {
        return null;
    }
}

export function hasRouteAccess(token, utilisateur, requiredRoles) {
    if (!token || !utilisateur) {
        return false;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
        return true;
    }

    const userRoles = Array.isArray(utilisateur.roles) ? utilisateur.roles : [];
    return requiredRoles.some((role) => userRoles.includes(role));
}

export function getPostLoginRoute(roles) {
    if (!Array.isArray(roles)) {
        return null;
    }

    if (roles.includes("ADMIN")) {
        return "/admin";
    }

    if (roles.includes("ENSEIGNANT")) {
        return "/enseignant";
    }

    if (roles.includes("RESPONSABLE_DEPARTEMENT")) {
        return "/responsable";
    }

    if (roles.includes("PERSONNEL_ADMINISTRATIF")) {
        return "/personneladm";
    }

    return null;
}

export function validateRegistrationForm(form) {
    if (!form || form.motDePasse !== form.confirmation) {
        return "Les mots de passe ne correspondent pas.";
    }

    if (!form.motDePasse || form.motDePasse.length < 8) {
        return "Le mot de passe doit contenir au moins 8 caractères.";
    }

    return null;
}
