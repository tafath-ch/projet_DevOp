# Manuel utilisateur : espace étudiant

Application « Gestion des absences et conseil de discipline ». Ce manuel explique à un étudiant comment consulter ses absences, les justifier, suivre ses notifications et son éventuel dossier disciplinaire, et gérer son profil.

## 1. Se connecter et se déconnecter

1. Ouvrir l'application dans le navigateur.
2. Saisir l'adresse e-mail et le mot de passe, puis cliquer sur **Se connecter**.
3. Un étudiant arrive directement dans son espace. Si le compte possède plusieurs rôles, choisir l'espace étudiant.
4. Pour quitter, cliquer sur **Se déconnecter** en bas du menu de gauche. Les données de session sont alors effacées.

![Connexion](images/etudiant-connexion.png)

Un message « E-mail ou mot de passe incorrect » s'affiche si les identifiants sont faux ou si le compte est désactivé.

## 2. Tableau de bord

Le tableau de bord résume l'assiduité de l'étudiant.

- **Bandeau d'état** : vert (assiduité correcte), orange (seuil bientôt atteint) ou rouge (seuil dépassé dans au moins un module).
- **Cartes** : absences totales, absences non justifiées, justificatifs en attente, notifications non lues.
- **Tableau par module** : nombre d'absences non justifiées, seuil autorisé et statut.

| Statut | Signification |
|---|---|
| Normal | Moins de 80 % du seuil |
| Attention | À partir de 80 % du seuil |
| Seuil dépassé | Plus d'absences non justifiées que le seuil |
| Seuil non défini | Aucun seuil n'est paramétré pour ce module |

Règle de calcul : seules comptent les absences au statut « absent » qui n'ont pas de justificatif accepté. Les retards et les absences justifiées ne comptent pas. Le seuil est propre à chaque module et à chaque groupe.

![Tableau de bord](images/etudiant-tableau-de-bord.png)

## 3. Mes absences

Le menu **Mes absences** liste les absences et retards, du plus récent au plus ancien : date, module, enseignant, statut (absent, retard ou justifié) et état du justificatif. Le bouton **Justifier** apparaît quand l'absence peut être justifiée.

![Mes absences](images/etudiant-absences.png)

## 4. Justifier une absence

1. Cliquer sur **Justifier** en face de l'absence.
2. Saisir le **motif** (10 caractères minimum).
3. Joindre le **justificatif** : PDF, JPG ou PNG, 2 Mo maximum.
4. Cliquer sur **Envoyer**.

Le justificatif passe à l'état « en attente ». L'administration l'accepte, ou le refuse avec un motif affiché dans la liste. Après un refus, il est possible de déposer un nouveau justificatif. Tant qu'un justificatif est en attente ou accepté, un deuxième dépôt est refusé.

![Justifier une absence](images/etudiant-justificatif.png)

## 5. Notifications

Le menu **Notifications** regroupe les alertes (par exemple un seuil bientôt atteint) et les informations (par exemple un justificatif accepté). Les non lues sont en couleur.

- **Marquer comme lue** : pour une notification.
- **Tout marquer comme lu** : pour toutes d'un coup.

Le compteur du tableau de bord se met à jour.

![Notifications](images/etudiant-notifications.png)

## 6. Conseil de discipline

Le menu **Conseil de discipline** affiche, s'ils existent :

- le **statut du dossier** : signalé, instruit, convoqué, jugé ou clos ;
- la **convocation** : date, heure, lieu et motif ;
- la **décision** rendue par le conseil.

Lorsqu'une décision existe, l'étudiant peut **former un recours** : saisir le motif (20 caractères minimum) puis cliquer sur **Former un recours**. Un seul recours est possible par décision. Sa date et son état s'affichent ensuite.

![Conseil de discipline](images/etudiant-discipline.png)

## 7. Mon profil

- **Photo de profil** : bouton appareil photo ou **Ajouter une photo** (JPG ou PNG, 2 Mo maximum). La photo peut être changée ou supprimée. Elle est enregistrée dans la base de données et n'est visible que par l'étudiant lui-même. Sans photo, ses initiales s'affichent.
- **Informations** : nom, prénom, e-mail, matricule, filière, niveau et groupe. Ces informations sont gérées par la scolarité et ne sont pas modifiables.
- **Coordonnées** : le numéro de téléphone (10 chiffres commençant par 05, 06 ou 07).
- **Sécurité** : changement de mot de passe (8 caractères minimum dont un chiffre). Le bouton **Afficher** révèle la saisie et une jauge indique la solidité.

![Profil](images/etudiant-profil.png)

## 8. Messages d'erreur fréquents

| Message | Cause | Solution |
|---|---|---|
| Le motif doit contenir au moins 10 caractères | Motif de justification trop court | Compléter le motif |
| Format accepté : PDF, JPG ou PNG | Mauvais type de fichier | Choisir un PDF, un JPG ou un PNG |
| Fichier trop volumineux (2 Mo maximum) | Fichier trop lourd | Réduire ou compresser le fichier |
| Un justificatif a déjà été déposé | Justificatif en attente ou accepté | Attendre la décision de l'administration |
| Le recours doit contenir au moins 20 caractères | Motif de recours trop court | Détailler le motif |
| Un recours a déjà été déposé | Un seul recours par décision | Suivre l'état du recours existant |
| Minimum 8 caractères dont un chiffre | Nouveau mot de passe trop faible | Choisir un mot de passe plus solide |
| Session expirée | Jeton de connexion expiré | Se reconnecter |