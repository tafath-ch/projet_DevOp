 
# Base de données MongoDB

## Projet
Gestion des absences et conseil de discipline.

## Nom de la base
GestionAbsencesDiscipline

## Modules

### Module A : Gestion des absences
- Utilisateurs et rôles multiples.
- Etudiants, enseignants et personnel administratif.
- Groupes et modules.
- Emplois du temps et séances.
- Présences, absences et retards.
- Justificatifs.
- Seuils d'absences.
- Notifications et alertes.

### Module B : Conseil de discipline
- Signalements.
- Dossiers disciplinaires.
- Pièces jointes.
- Convocations.
- Séances du conseil.
- Participations et votes.
- Décisions et sanctions.
- Recours.
- Archives et historiques.

## Scripts MongoDB

1. `01_create_collections.js` : création des collections.
2. `02_create_indexes.js` : création des index.
3. `03_schema_validation.js` : validation des documents.
4. `04_test_data.js` : insertion des données de test.

## Exécution

Exécuter les quatre scripts dans l'ordre indiqué,
dans MongoDB Shell.

## Relations

Les collections de profils utilisent `userId`
pour faire référence à la collection utilisateurs.

Les autres relations utilisent des ObjectId.

## Sécurité

Les mots de passe sont enregistrés sous forme de hachage.
Les fichiers justificatifs et pièces jointes sont conservés
dans un stockage sécurisé.
