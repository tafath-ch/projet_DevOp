
# Gestion des absences et conseil de discipline

## Présentation
Application de gestion des absences des étudiants et de suivi des procédures disciplinaires.

## Module A : Gestion des absences
- Enregistrement des présences, absences et retards.
- Dépôt des justificatifs.
- Validation ou refus des justificatifs.
- Alertes automatiques selon les seuils.
- Statistiques et export PDF/Excel.

## Module B : Conseil de discipline
- Signalement des incidents.
- Création et suivi des dossiers disciplinaires.
- Gestion des pièces jointes.
- Convocations des étudiants et des membres du conseil.
- Organisation des séances et gestion des votes.
- Enregistrement des décisions et sanctions.
- Gestion des recours et archives.

## Technologies
- Base de données : MongoDB.
- Backend : Node.js, Express et API JSON protégée par JWT.
- Frontend : React et Vite.

## Interfaces du portail

Le portail authentifié propose 17 interfaces adaptées aux rôles enregistrés :

- **Conseil de discipline (13)** : Tableau de bord, Signalements, Dossiers disciplinaires, Pièces jointes, Convocations, Séances conseil, Participations conseil, Votes, Décisions, Sanctions, Recours, Archives et Historiques dossiers.
- **Responsable administratif (4)** : Vue générale du département, Justificatifs & seuils, Annuaire du département et Statistiques globales.

Les listes, indicateurs, créations et mises à jour utilisent les collections MongoDB correspondantes. Les comptes `MEMBRE_CONSEIL` et `RESPONSABLE_DEPARTEMENT` voient les deux espaces; `ADMIN` peut également accéder aux deux. La connexion utilise les comptes de la collection `utilisateurs`.

### Démarrage local

1. Configurer `MONGODB_URI` vers la base `GestionAbsencesDiscipline` et définir un `JWT_SECRET` suffisamment long dans l'environnement du backend.
2. Dans `backend/`, exécuter `npm install`, puis `npm run dev`.
3. Dans `frontend/`, exécuter `npm install`, puis `npm run dev`.
4. Ouvrir l'adresse Vite indiquée dans le terminal. En développement, `/api` est relayé vers `http://localhost:5000`.

Les scripts de données de test MongoDB créent des comptes avec des empreintes de mot de passe fictives non utilisables pour se connecter. L'inscription API attribue uniquement le rôle `ETUDIANT`; un administrateur doit attribuer un rôle d'accès au portail (`MEMBRE_CONSEIL` ou `RESPONSABLE_DEPARTEMENT`) avant de pouvoir utiliser ces espaces.

## Organisation
- `database/` : base de données.
- `backend/` : partie serveur.
- `frontend/` : interfaces.
- `tests/` : tests du projet.
- `docs/` : documentation.

## Membres du groupe
Projet réalisé en groupe.
