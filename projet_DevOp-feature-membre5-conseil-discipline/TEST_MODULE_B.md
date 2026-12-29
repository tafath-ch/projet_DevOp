# Tester le Module B

Prérequis : Node.js 20 et MongoDB démarré (ou Docker Desktop).

## Backend (terminal 1)
    cd backend
    copy .env.example .env      (puis changez JWT_SECRET ; ne pas écraser un .env existant)
    npm ci
    npm start

## Frontend (terminal 2)
    cd frontend
    npm ci
    npm run dev

Ouvrez http://localhost:5173 et créez un compte, puis approuvez-le :

    cd backend
    npm run approve -- votre@email.com MEMBRE_CONSEIL

## Tests automatiques (PowerShell)
    cd backend
    $env:MONGO_TEST_URI="mongodb://127.0.0.1:27017/devops_test"
    npm test

    cd ..\frontend
    npm test
    npm run build

## Docker
    docker compose up --build
