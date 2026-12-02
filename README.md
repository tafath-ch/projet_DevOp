# 🎓 Plateforme de Gestion des Absences et du Conseil de Discipline

## 📌 1. Présentation du projet

La gestion des absences et des procédures disciplinaires représente un enjeu important dans les établissements universitaires. Le suivi manuel de ces opérations peut entraîner des difficultés organisationnelles, des retards de traitement et un manque de traçabilité.

Ce projet consiste à concevoir et développer une **plateforme web centralisée** permettant de digitaliser et d'automatiser la gestion des absences des étudiants ainsi que le suivi des procédures disciplinaires.

La plateforme vise à faciliter la collaboration entre les étudiants, les enseignants et l'administration, tout en assurant une meilleure organisation, une traçabilité des opérations et un accès structuré aux informations.

## 🎯 2. Objectifs du projet

- Digitaliser le suivi des présences, absences et retards.
- Simplifier le dépôt et le traitement des justificatifs.
- Automatiser les alertes selon des seuils d'absence configurables.
- Centraliser les signalements et les dossiers disciplinaires.
- Faciliter l'organisation des conseils de discipline.
- Assurer le suivi des décisions, sanctions et recours.
- Améliorer la transparence et la traçabilité des opérations administratives.

## ✨ 3. Fonctionnalités principales

### 3.1. 📅 Module A — Gestion des absences

Ce module permet d'assurer le suivi des présences et des absences des étudiants.

**Gestion des séances et des présences**

- Enregistrement des présences, absences et retards par les enseignants.
- Consultation de l'historique des absences par étudiant.

**Gestion des justificatifs**

- Soumission des justificatifs par les étudiants.
- Ajout de pièces justificatives.
- Validation ou refus des demandes par l'administration.
- Enregistrement du motif en cas de refus.

**Alertes et statistiques**

- Définition de seuils d'absence configurables.
- Génération automatique d'alertes lorsque les seuils sont atteints.
- Consultation des statistiques par étudiant, module, groupe et période.
- Exportation des données aux formats PDF et Excel.

### 3.2. ⚖️ Module B — Conseil de discipline

Ce module permet de digitaliser le processus disciplinaire, depuis le signalement d'un incident jusqu'à la décision finale.

**Gestion des signalements**

- Création de signalements d'incidents.
- Ajout de descriptions et de pièces jointes.
- Consultation et suivi des signalements.

**Gestion des dossiers disciplinaires**

- Validation et instruction des signalements par l'administration.
- Constitution et suivi des dossiers disciplinaires.
- Gestion des convocations des étudiants et des membres du conseil.

**Organisation du conseil**

- Planification des séances du conseil de discipline.
- Consultation des dossiers par les membres autorisés.
- Gestion des votes et validation des décisions.

**Décisions et recours**

- Enregistrement des décisions et des sanctions.
- Notification des étudiants concernés.
- Possibilité de soumettre un recours.
- Archivage et consultation de l'historique des procédures.

## 🖥️ 4. Interfaces du portail Conseil de discipline

Le portail authentifié propose 17 interfaces adaptées aux rôles enregistrés.

**Conseil de discipline (13 interfaces)**

1. Tableau de bord.
2. Signalements.
3. Dossiers disciplinaires.
4. Pièces jointes.
5. Convocations.
6. Séances conseil.
7. Participations conseil.
8. Votes.
9. Décisions.
10. Sanctions.
11. Recours.
12. Archives.
13. Historiques dossiers.

**Responsable administratif (4 interfaces)**

1. Vue générale du département.
2. Justificatifs et seuils.
3. Annuaire du département.
4. Statistiques globales.

Les comptes `MEMBRE_CONSEIL` et `RESPONSABLE_DEPARTEMENT` accèdent aux espaces correspondant à leurs autorisations. Le rôle `ADMIN` peut également accéder aux deux espaces.

La connexion utilise les comptes enregistrés dans la collection `utilisateurs`.

## 👥 5. Gestion des rôles

La plateforme repose sur une gestion des accès selon les responsabilités des utilisateurs.

| Rôle | Responsabilités principales |
|---|---|
| Étudiant | Consulter ses absences, déposer des justificatifs, recevoir des notifications et suivre ses dossiers. |
| Enseignant | Consulter ses séances et enregistrer les présences, absences et retards. |
| Administration | Gérer les utilisateurs, traiter les justificatifs, suivre les alertes et instruire les dossiers disciplinaires. |
| Membres du conseil | Consulter les dossiers, participer aux séances et effectuer les votes selon leurs autorisations. |
| Responsable du département | Consulter les informations du département, les justificatifs, les seuils et les statistiques. |

## 🛠️ 6. Technologies utilisées

Le projet s'appuie sur une architecture web moderne organisée autour d'un frontend, d'un backend et d'une base de données NoSQL.

| Technologie | Utilisation |
|---|---|
| React | Développement de l'interface utilisateur |
| Vite | Environnement de développement frontend |
| Node.js | Environnement d'exécution backend |
| Express.js | Développement de l'API REST |
| Mongoose | Communication entre le backend et MongoDB |
| MongoDB | Stockage des données |
| Docker | Conteneurisation des services |
| Docker Compose | Orchestration de l'environnement local |
| Git & GitHub | Gestion du code source et collaboration |
| GitHub Actions | Automatisation de l'intégration continue (CI) |

## 🏗️ 7. Architecture du projet

Le projet adopte une architecture séparant les différentes responsabilités afin de faciliter le développement, la maintenance et l'évolution de l'application.

```text
projet_DevOp/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── database/
│   └── mongodb/
│       ├── 01_create_collections.js
│       ├── 02_create_indexes.js
│       ├── 03_schema_validation.js
│       ├── 04_test_data.js
│       └── README.md
│
├── docs/
│   └── ...
│
├── tests/
│   └── ...
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

*Remarque : cette arborescence présente l'organisation générale du projet. Certains fichiers ou dossiers peuvent évoluer au cours du développement.*

## ⚙️ 8. Installation et lancement

### 8.1. Prérequis

Avant de commencer, assurez-vous de disposer des outils suivants :

- Node.js version 20 ou supérieure.
- npm.
- Git.
- Docker Desktop et Docker Compose.
- MongoDB si le lancement n'utilise pas Docker.

### 8.2. Cloner le dépôt

```bash
git clone https://github.com/tafath-ch/projet_DevOp.git
cd projet_DevOp
```

### 8.3. Configurer le backend

Dans le dossier `backend`, copiez le fichier `.env.example` vers `.env`.

Configurez les variables d'environnement nécessaires, notamment :

- `MONGODB_URI` : adresse de connexion à MongoDB.
- `JWT_SECRET` : clé secrète suffisamment longue pour la gestion des jetons JWT.

Le fichier `.env` ne doit jamais être publié sur GitHub.

Installez les dépendances :

```bash
cd backend
npm install
```

Démarrez le backend selon le script défini dans `package.json` :

```bash
npm start
```

Pour vérifier le fonctionnement de l'API, ouvrez :

http://localhost:5000/api/health

La réponse attendue dépend de la configuration du backend. Lorsque la connexion à MongoDB est établie, elle doit notamment indiquer que la base de données est connectée.

### 8.4. Configurer le frontend

Ouvrez un deuxième terminal, puis exécutez :

```bash
cd frontend
npm install
npm run dev
```

Ouvrez dans le navigateur l'adresse locale indiquée par Vite dans le terminal.

### 8.5. Lancer l'application en local sous Windows

1. Démarrez le service MongoDB.
2. Vérifiez la connexion avec la commande :

```bash
mongosh "mongodb://127.0.0.1:27017/projet_devop" --eval "db.runCommand({ping:1})"
```

Le résultat doit contenir `ok: 1`.

3. Configurez les variables d'environnement du backend à partir de `.env.example`.
4. Démarrez le backend.
5. Démarrez le frontend dans un deuxième terminal.
6. Créez un compte depuis l'écran d'inscription.

L'API enregistre le compte dans la base `projet_devop`, collection `utilisateurs`. Le mot de passe est stocké sous forme de hash et non en clair.

Les rôles du conseil et du personnel administratif restent attribués par un administrateur.

### 8.6. Vérifier qu'un compte est enregistré

Après une inscription réussie, exécutez cette commande dans un terminal en remplaçant l'adresse e-mail par celle du compte créé :

```bash
mongosh "mongodb://127.0.0.1:27017/projet_devop" --eval 'db.utilisateurs.findOne({email:"votre.adresse@exemple.com"},{nom:1,prenom:1,email:1,roles:1})'
```

Le document doit afficher l'adresse e-mail du compte et son rôle par défaut `ETUDIANT`.

Pour vérifier l'authentification, connectez-vous avec les identifiants enregistrés. Un e-mail ou un mot de passe incorrect doit être refusé.

### 8.7. Lancement avec Docker Compose

Lorsque la configuration Docker est prête, exécutez :

```bash
docker compose up --build
```

Pour arrêter les services :

```bash
docker compose down
```

## 🔄 9. DevOps et intégration continue

Le projet intègre une démarche DevOps afin d'améliorer la qualité du code et d'automatiser les vérifications à chaque modification.

### 9.1. Intégration continue (CI)

Une pipeline GitHub Actions est utilisée pour automatiser les étapes suivantes :

- Récupération du code source.
- Configuration de l'environnement Node.js.
- Installation des dépendances du frontend et du backend.
- Exécution des vérifications et des tests configurés.

La pipeline est déclenchée lors des événements `push` et `pull_request` sur les branches `develop` et `main`, selon la configuration du workflow.

### 9.2. Gestion de versions

Le développement est organisé autour de Git et GitHub :

- `main` : branche principale du projet.
- `develop` : branche d'intégration des fonctionnalités.
- `feature/*` : branches dédiées au développement des fonctionnalités.
- `chore/*` : branches dédiées aux tâches de configuration et de maintenance.

Les modifications sont intégrées progressivement afin de faciliter la collaboration entre les membres de l'équipe.

## 🧪 10. Tests et qualité

La qualité du projet est assurée progressivement à travers :

- Les tests des fonctionnalités backend.
- Les tests des interfaces frontend.
- Les vérifications automatisées par GitHub Actions.
- La validation des configurations et de l'environnement Docker.

## 🔐 11. Sécurité

La sécurité constitue un aspect important de la plateforme. Les principes suivants guident son développement :

- Authentification des utilisateurs.
- Gestion des autorisations selon les rôles.
- Protection des données personnelles des étudiants.
- Validation des données reçues par l'API.
- Protection des informations sensibles à travers les variables d'environnement.
- Contrôle de l'accès aux dossiers et pièces jointes.
- Stockage des mots de passe sous forme de hash.

## 🚀 12. Évolutions envisagées

Les évolutions pourront inclure :

- Amélioration des tableaux de bord et des indicateurs statistiques.
- Renforcement de la couverture des tests automatisés.
- Automatisation du déploiement continu (CD).
- Construction et publication des images Docker.
- Amélioration du système de notifications.
- Renforcement de la supervision et de la journalisation.

## 📚 13. Documentation

La documentation technique et les ressources de conception sont regroupées dans le répertoire `docs/`.

Les scripts et les informations relatives à la base de données MongoDB sont disponibles dans `database/mongodb/`.

---

**Projet : Plateforme de Gestion des Absences et du Conseil de Discipline**

**Dépôt GitHub :** https://github.com/tafath-ch/projet_DevOp