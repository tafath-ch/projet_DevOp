# 🐳 Docker – Guide de conteneurisation

## Prérequis

- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/install/) ≥ 2 (inclus avec Docker Desktop)

## Lancer le projet

```bash
# Depuis la racine du projet
docker compose up --build
```

| Service    | URL                          | Description                       |
|------------|------------------------------|-----------------------------------|
| Frontend   | http://localhost              | Application React (Nginx)         |
| Backend    | http://localhost:5000         | API Express                       |
| MongoDB    | mongodb://localhost:27017     | Base de données (accès direct)    |

## Arrêter le projet

```bash
docker compose down
```

Pour supprimer aussi les données MongoDB :

```bash
docker compose down -v
```

## Architecture des conteneurs

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Backend    │────▶│   MongoDB    │
│  (Nginx:80)  │/api │ (Express:5000)│     │  (27017)     │
└──────────────┘     └──────────────┘     └──────────────┘
      port 80             port 5000          volume persistant
```

- Le frontend proxy les requêtes `/api/*` vers le backend via Nginx.
- Le backend se connecte à la base `GestionAbsencesDiscipline`, utilisée aussi par les scripts d'initialisation MongoDB.
- Les données MongoDB sont persistées dans un volume Docker (`mongo_data`).
- Les scripts d'initialisation dans `database/mongodb/` sont exécutés automatiquement au premier démarrage de MongoDB.

## Variables d'environnement

| Variable    | Service  | Valeur par défaut             | Description                |
|-------------|----------|-------------------------------|----------------------------|
| `NODE_ENV`  | backend  | `production`                  | Mode d'exécution           |
| `PORT`      | backend  | `5000`                        | Port d'écoute du backend   |
| `MONGODB_URI` | backend  | `mongodb://mongo:27017/GestionAbsencesDiscipline` | URI de connexion MongoDB |
| `JWT_SECRET` | backend | À définir avant le déploiement | Clé secrète de signature des sessions |

L'API propose l'authentification (`/api/auth/login`), les indicateurs (`/api/portal/summary`) et les enregistrements persistés (`/api/portal/:collection`). Les routes sont protégées par JWT : les rôles `MEMBRE_CONSEIL` et `RESPONSABLE_DEPARTEMENT` ont accès aux deux espaces; `ADMIN` peut également accéder aux deux.

## Publication sur Docker Hub (CD)

Les images `frontend` et `backend` sont conçues pour être publiées sur Docker Hub.
Le workflow CD (`.github/workflows/cd.yml`) se chargera de :

1. Builder les images.
2. Les taguer (ex: `username/devops-frontend:latest`).
3. Les publier via `docker login` avec les secrets GitHub `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN`.

> **Note :** L'image officielle `mongo:7` n'est pas publiée — seules nos images applicatives le sont.
