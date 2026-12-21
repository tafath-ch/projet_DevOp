import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    parseStoredUser,
    hasRouteAccess,
    getPostLoginRoute,
    validateRegistrationForm,
} from "../src/utils/authUtils.js";

describe("Utilitaires d’authentification frontend (authUtils)", () => {
    it("parseStoredUser retourne null si la valeur est vide ou absente", () => {
        assert.equal(parseStoredUser(null), null);
        assert.equal(parseStoredUser(""), null);
    });

    it("parseStoredUser retourne null si le JSON est corrompu", () => {
        assert.equal(parseStoredUser("{invalid-json"), null);
    });

    it("parseStoredUser retourne l’objet utilisateur pour un JSON valide", () => {
        const user = parseStoredUser('{"id":"1","roles":["ADMIN"]}');
        assert.deepEqual(user, { id: "1", roles: ["ADMIN"] });
    });

    it("hasRouteAccess refuse l’accès sans token ou sans utilisateur", () => {
        assert.equal(hasRouteAccess(null, { roles: ["ADMIN"] }, ["ADMIN"]), false);
        assert.equal(hasRouteAccess("jwt", null, ["ADMIN"]), false);
    });

    it("hasRouteAccess autorise tout utilisateur authentifié si aucun rôle spécifique n’est exigé", () => {
        assert.equal(hasRouteAccess("jwt", { roles: ["ETUDIANT"] }, undefined), true);
        assert.equal(hasRouteAccess("jwt", { roles: ["ETUDIANT"] }, []), true);
    });

    it("hasRouteAccess refuse si le rôle requis ne correspond pas", () => {
        assert.equal(hasRouteAccess("jwt", { roles: ["ETUDIANT"] }, ["ADMIN"]), false);
    });

    it("hasRouteAccess autorise lorsque l’un des rôles correspond", () => {
        assert.equal(
            hasRouteAccess("jwt", { roles: ["ENSEIGNANT", "ADMIN"] }, ["ADMIN"]),
            true
        );
    });

    it("getPostLoginRoute redirige ADMIN vers /admin, ENSEIGNANT vers /enseignant et retourne null pour les autres rôles", () => {
        assert.equal(getPostLoginRoute(["ADMIN"]), "/admin");
        assert.equal(getPostLoginRoute(["ENSEIGNANT"]), "/enseignant");
        assert.equal(getPostLoginRoute(["ETUDIANT"]), null);
        assert.equal(getPostLoginRoute(null), null);
    });

    it("validateRegistrationForm rejette des mots de passe différents", () => {
        const error = validateRegistrationForm({
            motDePasse: "Secret123",
            confirmation: "Autre123",
        });
        assert.match(error, /ne correspondent pas/i);
    });

    it("validateRegistrationForm rejette un mot de passe de moins de 8 caractères", () => {
        const error = validateRegistrationForm({
            motDePasse: "abc123",
            confirmation: "abc123",
        });
        assert.match(error, /8 caractères/i);
    });

    it("validateRegistrationForm retourne null pour un formulaire valide", () => {
        const error = validateRegistrationForm({
            motDePasse: "Secret123!",
            confirmation: "Secret123!",
        });
        assert.equal(error, null);
    });
});
