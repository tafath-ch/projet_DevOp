# 🐳 Docker – Guide de conteneurisation

## Prérequis

- [Docker](https://docs.docker.com/get-docker/) ≥ 24
- [Docker Compose](https://docs.docker.com/compose/install/) ≥ 2 (inclus avec Docker Desktop)
- Le service MongoDB Windows doit être installé et démarré.

## Lancer le projet

```bash
# Depuis la racine du projet
docker compose up --build
```

| Service    | URL                          | Description                       |
|------------|------------------------------|-----------------------------------|
| Frontend   | http://localhost              | Application React (Nginx)         |
| Backend    | http://localhost:5000         | API Express                       |
| MongoDB    | mongodb://127.0.0.1:27017/GestionAbsencesDiscipline | Service MongoDB Windows |

## Arrêter le projet

```bash
docker compose down
```

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌────────────────────────┐
│   Frontend   │────▶│   Backend    │────▶│ MongoDB Windows        │
│  (Nginx:80)  │/api │ (Express:5000)│     │ GestionAbsencesDiscipline │
└──────────────┘     └──────────────┘     └────────────────────────┘
```

- Le frontend proxy les requêtes `/api/*` vers le backend via Nginx.
- Le backend Docker se connecte au MongoDB Windows via `host.docker.internal`.
- Les comptes du portail sont enregistrés dans la base `GestionAbsencesDiscipline`, collection `conseil_respo`.
- Dans Compass, utilisez `mongodb://127.0.0.1:27017`.

## Variables d'environnement

| Variable    | Service  | Valeur par défaut             | Description                |
|-------------|----------|-------------------------------|----------------------------|
| `NODE_ENV`  | backend  | `production`                  | Mode d'exécution           |
| `PORT`      | backend  | `5000`                        | Port d'écoute du backend   |
| `MONGO_URI` | backend  | `mongodb://host.docker.internal:27017/GestionAbsencesDiscipline` | URI de connexion MongoDB |

## Publication sur Docker Hub (CD)

Les images `frontend` et `backend` sont conçues pour être publiées sur Docker Hub.
Le workflow CD (`.github/workflows/cd.yml`) se chargera de :

1. Builder les images.
2. Les taguer (ex: `username/devops-frontend:latest`).
3. Les publier via `docker login` avec les secrets GitHub `DOCKERHUB_USERNAME` et `DOCKERHUB_TOKEN`.

> **Note :** MongoDB est fourni par le service Windows local et n'est pas conteneurisé dans cette configuration.
