# 🎓 Plateforme de Gestion des Absences et du Conseil de Discipline

\<p align="center">
&#x20; \*\*Une solution numérique pour moderniser le suivi des absences et la gestion des procédures disciplinaires au sein des établissements universitaires.\*\*
\</p>

\<p align="center">
&#x20; ![Node.js]\([https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js&logoColor=white](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js\&logoColor=white))
&#x20; ![React]\([https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react\&logoColor=black))
&#x20; ![MongoDB]\([https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb\&logoColor=white))
&#x20; ![Docker]\([https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker&logoColor=white](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker\&logoColor=white))
&#x20; ![GitHub Actions]\([https://img.shields.io/badge/GitHub%20Actions-CI-2088FF?logo=githubactions&logoColor=white](https://img.shields.io/badge/GitHub%20Actions-CI-2088FF?logo=githubactions\&logoColor=white))
\</p>

---

## 📌 Présentation du projet

La gestion des absences et des procédures disciplinaires représente un enjeu important dans les établissements universitaires. Le suivi manuel de ces opérations peut entraîner des difficultés organisationnelles, des retards de traitement et un manque de traçabilité.

Ce projet consiste à concevoir et développer une **plateforme web centralisée** permettant de digitaliser et d'automatiser la gestion des absences des étudiants ainsi que le suivi des procédures disciplinaires.

La plateforme vise à faciliter la collaboration entre les étudiants, les enseignants et l'administration, tout en assurant une meilleure organisation, une traçabilité des opérations et un accès structuré aux informations.

## 🎯 Objectifs

- Digitaliser le suivi des présences, absences et retards.
- Simplifier le dépôt et le traitement des justificatifs.
- Automatiser les alertes selon des seuils d'absence configurables.
- Centraliser les signalements et les dossiers disciplinaires.
- Faciliter l'organisation des conseils de discipline.
- Assurer le suivi des décisions, sanctions et recours.
- Améliorer la transparence et la traçabilité des opérations administratives.

## ✨ Fonctionnalités principales

### 1. 📅 Module A — Gestion des absences

Ce module permet d'assurer le suivi des présences et des absences des étudiants.

**Gestion des séances et des présences**

- Association des séances aux emplois du temps.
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

### 2. ⚖️ Module B — Conseil de discipline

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

## 👥 Gestion des rôles

La plateforme repose sur une gestion des accès selon les responsabilités des utilisateurs.

| Rôle               | Responsabilités principales                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| Étudiant           | Consulter ses absences, déposer des justificatifs, recevoir des notifications et suivre ses dossiers.           |
| Enseignant         | Consulter ses séances et enregistrer les présences, absences et retards.                                        |
| Administration     | Gérer les utilisateurs, traiter les justificatifs, suivre les alertes et instruire les dossiers disciplinaires. |
| Membres du conseil | Consulter les dossiers, participer aux séances et effectuer les votes selon leurs autorisations.                |

## 🛠️ Technologies utilisées

Le projet s'appuie sur une architecture web moderne organisée autour d'un frontend, d'un backend et d'une base de données NoSQL.

| Technologie    | Utilisation                                   |
| -------------- | --------------------------------------------- |
| React          | Développement de l'interface utilisateur      |
| Vite           | Environnement de développement frontend       |
| Node.js        | Environnement d'exécution backend             |
| Express.js     | Développement de l'API REST                   |
| MongoDB        | Stockage des données                          |
| Docker         | Conteneurisation des services                 |
| Docker Compose | Orchestration de l'environnement local        |
| Git & GitHub   | Gestion du code source et collaboration       |
| GitHub Actions | Automatisation de l'intégration continue (CI) |

## 🏗️ Architecture du projet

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

## ⚙️ Installation et lancement

### Prérequis

Avant de commencer, assurez-vous de disposer des outils suivants :

- [Node.js](https://nodejs.org/) version 20 ou supérieure.
- npm.
- [Git](https://git-scm.com/).
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) et Docker Compose.
- Un environnement MongoDB si le lancement n'utilise pas Docker.

### 1. Cloner le dépôt

```bash
git clone https://github.com/tafath-ch/projet_DevOp.git
cd projet_DevOp
```

### 2. Installer les dépendances du backend

```bash
cd backend
npm ci
```

### 3. Installer les dépendances du frontend

```bash
cd ../frontend
npm ci
```

### 4. Configurer l'environnement

Configurer les variables d'environnement nécessaires au frontend, au backend et à la connexion MongoDB, en suivant les fichiers d'exemple fournis dans le projet.

**Important :** ne jamais publier les fichiers `.env` contenant des identifiants ou des informations sensibles.

### 5. Lancer l'application

Le lancement peut être effectué séparément depuis les répertoires frontend et backend, selon les scripts définis dans leurs fichiers `package.json`.

Pour utiliser Docker Compose, lorsque la configuration est prête :

```bash
docker compose up --build
```

## 🔄 DevOps et intégration continue

Le projet intègre une démarche DevOps afin d'améliorer la qualité du code et d'automatiser les vérifications à chaque modification.

### Intégration continue (CI)

Une pipeline GitHub Actions est utilisée pour automatiser les étapes suivantes :

- Récupération du code source.
- Configuration de l'environnement Node.js.
- Installation des dépendances du frontend et du backend.
- Exécution des vérifications et des tests configurés.

La pipeline est déclenchée lors des événements `push` et `pull_request` sur les branches `develop` et `main`.

### Gestion de versions

Le développement est organisé autour de Git et GitHub :

- `main` : branche principale du projet.
- `develop` : branche d'intégration des fonctionnalités.
- `feature/*` : branches dédiées au développement des fonctionnalités.
- `chore/*` : branches dédiées aux tâches de configuration et de maintenance.

Les modifications sont intégrées progressivement afin de faciliter la collaboration entre les membres de l'équipe.

## 🧪 Tests et qualité

La qualité du projet est assurée progressivement à travers :

- Les tests des fonctionnalités backend.
- Les tests des interfaces frontend.
- Les vérifications automatisées par GitHub Actions.
- La validation des configurations et de l'environnement Docker.

## 🔐 Sécurité

La sécurité constitue un aspect important de la plateforme. Les principes suivants guident son développement :

- Authentification des utilisateurs.
- Gestion des autorisations selon les rôles.
- Protection des données personnelles des étudiants.
- Validation des données reçues par l'API.
- Protection des informations sensibles à travers les variables d'environnement.
- Contrôle de l'accès aux dossiers et pièces jointes.

## 🚀 Évolutions envisagées

Les évolutions pourront inclure :

- Amélioration des tableaux de bord et des indicateurs statistiques.
- Renforcement de la couverture des tests automatisés.
- Automatisation du déploiement continu (CD).
- Construction et publication des images Docker.
- Amélioration du système de notifications.
- Renforcement de la supervision et de la journalisation.

## 📚 Documentation

La documentation technique et les ressources de conception sont regroupées dans le répertoire `docs/`.

Les scripts et les informations relatives à la base de données MongoDB sont disponibles dans `database/mongodb/`.

## 📄 Licence

Projet académique réalisé dans le cadre du module DevOps.

---

\<p align="center">
&#x20; \*\*Développé avec rigueur, collaboration et une approche DevOps.\*\*
\</p>
