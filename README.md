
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
   `mongosh "mongodb://127.0.0.1:27017/GestionAbsencesDiscipline" --eval "db.runCommand({ping:1})"`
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
5. L'écran d'inscription propose le type fixe « Membre du conseil / Responsable ». La demande est enregistrée dans `conseil_respo` avec `actif: false` et sans rôle attribué. Après vérification, un administrateur choisit le rôle exact (`MEMBRE_CONSEIL` ou `RESPONSABLE_DEPARTEMENT`) dans MongoDB Compass, puis passe `actif` à `true`. Le mot de passe est stocké sous forme de hash, jamais en clair.

### Vérifier qu'un compte est enregistré
En lancement local, vérifiez une demande conseil/responsable dans `conseil_respo` :
`mongosh "mongodb://127.0.0.1:27017/GestionAbsencesDiscipline" --eval 'db.conseil_respo.findOne({email:"votre.adresse@exemple.com"},{nom:1,prenom:1,email:1,roles:1,actif:1})'`
La demande apparaît avec `actif: false` et un tableau `roles` vide; le compte ne peut se connecter qu'après attribution du rôle et activation.

### Inscriptions avec Docker Compose
Le backend Docker se connecte au service MongoDB Windows existant. Dans MongoDB Compass, connectez-vous à `mongodb://127.0.0.1:27017`, puis ouvrez `GestionAbsencesDiscipline` → `conseil_respo`. Les demandes créées par le formulaire y apparaissent avec `actif: false` et `roles: []`. Pour les approuver, attribuez le rôle vérifié (`MEMBRE_CONSEIL` ou `RESPONSABLE_DEPARTEMENT`), puis mettez `actif` à `true`.

## Organisation
- `database/` : base de données.
- `backend/` : partie serveur.
- `frontend/` : interfaces.
- `tests/` : tests du projet.
- `docs/` : documentation.

## Membres du groupe
Projet réalisé en groupe.
