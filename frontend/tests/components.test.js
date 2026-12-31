import { describe, it, before, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { createServer } from "vite";

function createMemoryStorage(initial = {}) {
    const store = new Map(Object.entries(initial));
    return {
        getItem(key) {
            return store.has(key) ? store.get(key) : null;
        },
        setItem(key, value) {
            store.set(key, String(value));
        },
        removeItem(key) {
            store.delete(key);
        },
        clear() {
            store.clear();
        },
    };
}

describe("Composants React frontend (rendu et protection des routes)", () => {
    let vite;
    let ProtectedRoute;
    let Login;
    let Register;
    let EnseignantDashboard;
    let ResponsableDashboard;
    const previousStorage = globalThis.localStorage;

    before(async () => {
        vite = await createServer({
            server: { middlewareMode: true },
            appType: "custom",
            logLevel: "silent",
        });

        ({ default: ProtectedRoute } = await vite.ssrLoadModule("/src/components/ProtectedRoute.jsx"));
        ({ default: Login } = await vite.ssrLoadModule("/src/pages/Login.jsx"));
        ({ default: Register } = await vite.ssrLoadModule("/src/pages/Register.jsx"));
        ({ default: EnseignantDashboard } = await vite.ssrLoadModule("/src/pages/EnseignantDashboard.jsx"));
        ({ default: ResponsableDashboard } = await vite.ssrLoadModule("/src/pages/ResponsableDashboard.jsx"));
    });

    after(async () => {
        globalThis.localStorage = previousStorage;
        if (vite) {
            await vite.close();
        }
    });

    afterEach(() => {
        globalThis.localStorage = createMemoryStorage();
    });

    it("ProtectedRoute bloque l’accès et redirige vers / sans session", () => {
        globalThis.localStorage = createMemoryStorage();

        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                { initialEntries: ["/admin"] },
                React.createElement(
                    Routes,
                    null,
                    React.createElement(Route, { path: "/", element: React.createElement("div", null, "Page Connexion") }),
                    React.createElement(Route, {
                        path: "/admin",
                        element: React.createElement(
                            ProtectedRoute,
                            { roles: ["ADMIN"] },
                            React.createElement("div", null, "Espace Admin")
                        ),
                    })
                )
            )
        );

        assert.doesNotMatch(html, /Espace Admin/);
    });

    it("ProtectedRoute bloque un étudiant sur une route ADMIN", () => {
        globalThis.localStorage = createMemoryStorage({
            token: "fake-jwt",
            utilisateur: JSON.stringify({ id: "1", roles: ["ETUDIANT"] }),
        });

        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                { initialEntries: ["/admin"] },
                React.createElement(
                    Routes,
                    null,
                    React.createElement(Route, { path: "/", element: React.createElement("div", null, "Page Connexion") }),
                    React.createElement(Route, {
                        path: "/admin",
                        element: React.createElement(
                            ProtectedRoute,
                            { roles: ["ADMIN"] },
                            React.createElement("div", null, "Espace Admin")
                        ),
                    })
                )
            )
        );

        assert.doesNotMatch(html, /Espace Admin/);
    });

    it("ProtectedRoute affiche le contenu protégé pour un administrateur authentifié", () => {
        globalThis.localStorage = createMemoryStorage({
            token: "fake-jwt",
            utilisateur: JSON.stringify({ id: "1", roles: ["ADMIN"] }),
        });

        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                { initialEntries: ["/admin"] },
                React.createElement(
                    Routes,
                    null,
                    React.createElement(Route, {
                        path: "/admin",
                        element: React.createElement(
                            ProtectedRoute,
                            { roles: ["ADMIN"] },
                            React.createElement("div", null, "Espace Admin")
                        ),
                    })
                )
            )
        );

        assert.match(html, /Espace Admin/);
    });

    it("Login affiche le titre universitaire et les champs de connexion", () => {
        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                null,
                React.createElement(Login)
            )
        );

        assert.match(html, /UNIVERSITE A\.MIRA-BEJAIA/i);
        assert.match(html, /type="email"/i);
        assert.match(html, /type="password"/i);
    });

    it("Register affiche le formulaire d’inscription avec confirmation de mot de passe", () => {
        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                null,
                React.createElement(Register)
            )
        );

        assert.match(html, /name="nom"/i);
        assert.match(html, /name="email"/i);
        assert.match(html, /name="motDePasse"/i);
        assert.match(html, /name="confirmation"/i);
    });

    it("EnseignantDashboard affiche l’espace enseignant et ses onglets principaux", () => {
        globalThis.localStorage = createMemoryStorage({
            token: "fake-jwt",
            utilisateur: JSON.stringify({ id: "1", nom: "Chabana", prenom: "Tafath", roles: ["ENSEIGNANT"] }),
        });

        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                null,
                React.createElement(EnseignantDashboard)
            )
        );

        assert.match(html, /Espace Enseignant/i);
        assert.match(html, /Saisie des absences/i);
        assert.match(html, /Statistiques &amp; Export/i);
        assert.match(html, /Signalements Discipline/i);
    });

    it("ResponsableDashboard affiche l’espace responsable de département et la vue globale", () => {
        globalThis.localStorage = createMemoryStorage({
            token: "fake-jwt",
            utilisateur: JSON.stringify({ id: "2", nom: "Admin", prenom: "Chef", roles: ["RESPONSABLE_DEPARTEMENT"] }),
        });

        const html = renderToStaticMarkup(
            React.createElement(
                MemoryRouter,
                null,
                React.createElement(ResponsableDashboard)
            )
        );

        assert.match(html, /Responsable Dépt\./i);
        assert.match(html, /Vue globale/i);
        assert.match(html, /Statistiques globales/i);
        assert.match(html, /Suivi Discipline/i);
    });
});
