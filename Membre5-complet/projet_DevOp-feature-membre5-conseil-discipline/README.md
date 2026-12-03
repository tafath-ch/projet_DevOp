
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
- Backend : Express, Node.js et Mongoose.
- Frontend : React et Vite.

## Lancer l'application en local (Windows)
1. Démarrez le service MongoDB. Vérifiez la connexion avec :
   `mongosh "mongodb://127.0.0.1:27017/projet_devop" --eval "db.runCommand({ping:1})"`
   Le résultat doit contenir `ok: 1`.
2. Dans `backend`, copiez `.env.example` vers `.env`. Gardez l'URI locale proposée et remplacez `JWT_SECRET` par une longue valeur aléatoire. Le fichier `.env` est ignoré par Git.
3. Dans un terminal, démarrez l'API :
   `cd backend`
   `npm install`
   `npm start`
   Ouvrez `http://localhost:5000/api/health` : vous devez voir `{"status":"ok","database":"connected"}`.
4. Dans un deuxième terminal, démarrez le frontend :
   `cd frontend`
   `npm install`
   `npm run dev`
5. Créez un compte depuis l'écran d'inscription. L'API enregistre le compte dans la base `projet_devop`, collection `utilisateurs`. Le mot de passe est stocké sous forme de hash, jamais en clair. Les rôles du conseil et du personnel administratif restent attribués par un administrateur.

### Vérifier qu'un compte est enregistré
Après une inscription réussie, dans un terminal exécutez :
`mongosh "mongodb://127.0.0.1:27017/projet_devop" --eval 'db.utilisateurs.findOne({email:"votre.adresse@exemple.com"},{nom:1,prenom:1,email:1,roles:1})'`
Le document doit afficher le même e-mail et un rôle par défaut `ETUDIANT`. Pour vérifier l'authentification, connectez-vous avec ces identifiants ; un e-mail/mot de passe incorrect doit être refusé.

## Organisation
- `database/` : base de données.
- `backend/` : partie serveur.
- `frontend/` : interfaces.
- `tests/` : tests du projet.
- `docs/` : documentation.

## Membres du groupe
Projet réalisé en groupe.
