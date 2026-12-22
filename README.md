# IMMOBILI · SOMMEIL-ERP

SOMMEIL-ERP est l'ERP d'un atelier de meubles de chambre (lits, matelas, armoires, commodes…).
Il couvre toute la chaîne de l'atelier :

| Module | Ce qu'il fait |
|---|---|
| Tableau de bord | Commandes, délais, stock et chiffre d'affaires par semaine, export CSV |
| Catalogue | Produits, variantes (taille, finition) et nomenclature (BOM : matières par produit) |
| Stocks & alertes | Disponible, réservé (BCC), en cours (OF/BA), seuil d'alerte, réapprovisionnement |
| Ventes | Devis (Brouillon → Envoyé → Accepté) puis transformation en bon de commande client (BCC) |
| Atelier (OF) | Ordres de fabrication en Kanban (glisser-déposer), contrôle qualité, clôture |
| Achats | Bons d'achat fournisseurs (BA), réception partielle ou totale |
| Livraisons | Planning des livraisons, clôture avec motif de retard |
| Facturation | Factures, paiements, PDF |

Chaque utilisateur a un rôle (**admin**, **atelier**, **commercial**, **achats**). Le rôle décide des pages visibles
et des actions permises. Les montants sont cachés aux rôles atelier et achats.

---

## Sommaire

1. [Technologies](#1-technologies)
2. [Organisation du code](#2-organisation-du-code)
3. [Installer le projet en local avec XAMPP (Windows)](#3-installer-le-projet-en-local-avec-xampp-windows)
4. [Lancer le projet au quotidien](#4-lancer-le-projet-au-quotidien)
5. [Comptes de démonstration](#5-comptes-de-démonstration)
6. [Travailler à plusieurs avec Git et GitHub](#6-travailler-à-plusieurs-avec-git-et-github)
7. [Problèmes fréquents](#7-problèmes-fréquents)
8. [Autre méthode : Laravel Sail (Linux)](#8-autre-méthode--laravel-sail-linux)

---

## 1. Technologies

| Partie | Outil |
|---|---|
| Backend (API) | Laravel 13 (PHP **8.4 ou plus**), Sanctum pour les jetons de connexion |
| Base de données | MariaDB (celle de XAMPP convient), gérée avec phpMyAdmin |
| Frontend | React 19, Vite 8, Tailwind CSS 4, icônes lucide-react |
| Versionnement | Git + GitHub : <https://github.com/BADGOAST/IMMOBILI> |

L'API répond sous `/api/v1/...` (69 routes). Le frontend React est servi par Laravel sur toutes les autres adresses.

## 2. Organisation du code

```text
IMMOBILI/
├── app/
│   ├── Http/Controllers/Api/V1/   ← un contrôleur par module (Auth, Catalogue, Stock, Sales…)
│   ├── Http/Middleware/           ← ApiAuth (jeton), AllowRoles (rôles), ForceJson
│   ├── Models/                    ← modèles Eloquent (Product, Order, Invoice…)
│   └── Support/                   ← format des réponses, règles de stock, PDF
├── database/
│   ├── migrations/                ← création des tables
│   └── seeders/SommeilErpSeeder.php  ← données et comptes de démonstration
├── resources/
│   ├── js/sommeil/                ← tout le frontend React
│   │   ├── App.jsx                ← squelette : menu, thème clair/sombre, connexion
│   │   ├── pages/                 ← une page par module
│   │   ├── components/MotionUI.jsx← boutons, graphiques, animations
│   │   └── services/apiClient.js  ← appels à l'API
│   └── views/sommeil.blade.php    ← page HTML qui charge React
├── routes/
│   ├── api.php                    ← routes de l'API /api/v1
│   └── web.php                    ← renvoie toutes les autres adresses vers React
├── .env.example                   ← modèle de configuration (à copier en .env)
└── vite.config.js                 ← compilation du frontend
```

---

## 3. Installer le projet en local avec XAMPP (Windows)

> Cette installation se fait **une seule fois** par ordinateur. Comptez 30 à 45 minutes.

### Pourquoi deux PHP ?

Laravel 13 demande **PHP 8.4.1 ou plus**. La version de XAMPP téléchargeable sur apachefriends.org
est livrée avec PHP 8.2, qui est trop ancien. On garde donc XAMPP tel quel pour **MariaDB et phpMyAdmin**,
et on installe à côté un PHP 8.4 qui sert uniquement à Laravel. Rien de XAMPP n'est modifié.

### Étape 3.1 : installer les logiciels

| Logiciel | Où le trouver | Remarque |
|---|---|---|
| XAMPP | <https://www.apachefriends.org> | Installez-le dans `C:\xampp` |
| PHP 8.4 | <https://windows.php.net/download/> | Prenez **VS17 x64 Thread Safe**, fichier `.zip` |
| Composer | <https://getcomposer.org/Composer-Setup.exe> | Pendant l'installation, choisissez `C:\php84\php.exe` |
| Node.js LTS | <https://nodejs.org> | Fournit `npm`, pour compiler le frontend |
| Git | <https://git-scm.com/download/win> | Laissez les options par défaut |

**Installer PHP 8.4 :**

1. Décompressez le `.zip` de PHP dans `C:\php84` (vous devez voir `C:\php84\php.exe`).
2. Dans `C:\php84`, copiez `php.ini-development` et renommez la copie en `php.ini`.
3. Ouvrez `php.ini` avec le Bloc-notes. Cherchez chaque ligne ci-dessous et **retirez le `;`** qui est au début :

   ```ini
   extension_dir = "ext"
   extension=curl
   extension=fileinfo
   extension=intl
   extension=mbstring
   extension=openssl
   extension=pdo_mysql
   extension=sodium
   extension=zip
   ```

4. Ajoutez `C:\php84` au `Path` de Windows :
   menu Démarrer → tapez **variables d'environnement** → *Modifier les variables d'environnement système* →
   **Variables d'environnement…** → dans *Variables utilisateur*, sélectionnez `Path` → **Modifier** → **Nouveau** →
   tapez `C:\php84` → OK partout.
5. **Fermez puis rouvrez** le terminal, puis vérifiez :

   ```powershell
   php -v          # doit afficher PHP 8.4.x
   composer -V
   node -v
   npm -v
   git --version
   ```

   Si `php -v` affiche 8.2, c'est le PHP de XAMPP qui passe en premier : dans `Path`, montez `C:\php84` tout en haut.

### Étape 3.2 : configurer Git (une seule fois)

```powershell
git config --global user.name "Prénom Nom"
git config --global user.email "adresse-de-votre-compte-github@exemple.com"
```

### Étape 3.3 : cloner le dépôt

« Cloner » = télécharger le dépôt GitHub sur votre ordinateur, avec tout son historique.

```powershell
cd C:\
mkdir projets
cd projets
git clone https://github.com/BADGOAST/IMMOBILI.git
cd IMMOBILI
```

Si le dépôt est privé, Git ouvre une fenêtre de connexion GitHub : connectez-vous avec votre compte.
Vous devez avoir été invité comme collaborateur.

### Étape 3.4 : créer la base de données

1. Ouvrez le **XAMPP Control Panel** et cliquez sur **Start** devant **MySQL** (c'est MariaDB) et devant **Apache**
   (Apache sert seulement à phpMyAdmin).
2. Ouvrez <http://localhost/phpmyadmin>.
3. Cliquez sur **Nouvelle base de données**, nom : `sommeil_erp_db`, interclassement : `utf8mb4_unicode_ci` → **Créer**.

### Étape 3.5 : installer les dépendances et configurer `.env`

Toujours dans `C:\projets\IMMOBILI` :

```powershell
composer install
npm install
copy .env.example .env
php artisan key:generate
```

Ouvrez `.env` avec un éditeur (VS Code, Bloc-notes) et remplacez le bloc de la base de données par :

```env
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sommeil_erp_db
DB_USERNAME=root
DB_PASSWORD=
```

Avec XAMPP, l'utilisateur `root` n'a pas de mot de passe par défaut : laissez `DB_PASSWORD=` vide.

> Le fichier `.env` est **personnel** : il n'est jamais envoyé sur GitHub (il est dans `.gitignore`).

### Étape 3.6 : créer les tables et les données de démonstration

```powershell
php artisan migrate
php artisan db:seed --class=SommeilErpSeeder
```

Dans phpMyAdmin, la base `sommeil_erp_db` contient maintenant les tables (`products`, `orders`, `invoices`…).

### Étape 3.7 : compiler le frontend et lancer le site

```powershell
npm run build
php artisan serve
```

Ouvrez <http://127.0.0.1:8000> : l'écran de connexion de SOMMEIL-ERP s'affiche. Pour arrêter le serveur : `Ctrl + C`.

---

## 4. Lancer le projet au quotidien

1. XAMPP Control Panel → **Start** sur **MySQL** (et **Apache** si vous voulez phpMyAdmin).
2. Dans le dossier du projet, récupérez le travail des autres et mettez à jour :

   ```powershell
   git checkout main
   git pull
   composer install
   npm install
   php artisan migrate
   ```

3. Lancez le projet. Il y a deux façons de faire :

   - **Pour regarder le site**, utilisez la version compilée (un seul terminal) :

     ```powershell
     npm run build
     php artisan serve
     ```

   - **Pour modifier le frontend**, utilisez le rechargement automatique. Il faut deux terminaux ouverts en même temps :

     ```powershell
     # terminal 1
     php artisan serve
     # terminal 2
     npm run dev
     ```

     Chaque modification d'un fichier `.jsx` apparaît tout de suite dans le navigateur. Quand vous arrêtez `npm run dev`,
     supprimez le fichier `public\hot` s'il existe, sinon la page reste blanche.

**Repartir d'une base propre** (efface toutes les données de la base locale) :

```powershell
php artisan migrate:fresh
php artisan db:seed --class=SommeilErpSeeder
```

---

## 5. Comptes de démonstration

Créés par `SommeilErpSeeder`, tous avec le mot de passe **`Sommeil2026!`** :

| Rôle | E-mail | Pages visibles |
|---|---|---|
| Direction (admin) | `admin@atelier-sommeil.ma` | Toutes |
| Atelier | `karim@atelier-sommeil.ma` | Tableau de bord, catalogue, stocks, atelier, achats, livraisons (sans montants) |
| Commercial | `salma@atelier-sommeil.ma` | Toutes sauf Achats |
| Achats | `omar@atelier-sommeil.ma` | Toutes sauf Ventes et Facturation (sans montants) |

Sur l'écran de connexion, cliquez sur un rôle pour remplir l'e-mail automatiquement.

> Ces comptes servent **uniquement en local**. Ne les utilisez jamais sur un serveur public.

---

## 6. Travailler à plusieurs avec Git et GitHub

### 6.1 Le vocabulaire

| Mot | Ce que ça veut dire |
|---|---|
| **Dépôt** (repository) | Le projet et tout son historique. Il existe sur GitHub (*origin*) et sur chaque ordinateur. |
| **Clone** | Copie du dépôt GitHub sur votre ordinateur (à faire une seule fois, étape 3.3). |
| **Commit** | Une « photo » de vos modifications, avec un message qui explique ce qui a changé. |
| **Branche** | Une ligne de travail séparée. `main` est la version stable et partagée. |
| **Push** | Envoyer vos commits de votre ordinateur vers GitHub. |
| **Pull** | Récupérer sur votre ordinateur les commits des autres depuis GitHub. |
| **Pull Request (PR)** | Une demande sur GitHub pour fusionner votre branche dans `main`, avec relecture. |
| **Merge** | La fusion d'une branche dans une autre. |
| **Conflit** | Deux personnes ont modifié les mêmes lignes ; Git vous demande de choisir. |

### 6.2 Les règles de l'équipe

1. **On ne travaille jamais directement sur `main`.** Chaque tâche a sa propre branche.
2. Nom de branche : `type/prenom-sujet`, par exemple `feat/salma-export-pdf`, `fix/karim-stock-negatif`, `docs/omar-readme`.
   Types : `feat` (nouvelle fonction), `fix` (correction), `docs` (documentation), `refactor` (réorganisation du code).
3. On fait des commits petits et fréquents, avec un message clair : `fix: le stock ne peut plus devenir négatif`.
4. On fait `git pull` sur `main` **avant** de créer une branche.
5. On fusionne dans `main` **uniquement par une Pull Request**, relue par au moins une autre personne.
6. On n'envoie jamais `.env`, `vendor/`, `node_modules/` ni `public/build/` (le fichier `.gitignore` s'en charge).

### 6.3 Le cycle complet d'une tâche

```text
main ──●──────────────●── (merge de la PR)
        \            /
         ●──●──●────●     feat/salma-export-pdf
        commit commit push → Pull Request → relecture → merge
```

**① Partir de la dernière version de `main` (pull)**

```powershell
git checkout main
git pull
```

**② Créer votre branche**

```powershell
git checkout -b feat/salma-export-pdf
```

**③ Coder, puis vérifier ce qui a changé**

```powershell
git status        # liste des fichiers modifiés
git diff          # détail des lignes modifiées
```

**④ Enregistrer vos modifications (commit)**

```powershell
git add .
git commit -m "feat: export PDF des devis"
```

Recommencez ③ et ④ autant de fois que nécessaire.

**⑤ Envoyer votre branche sur GitHub (push)**

La première fois pour cette branche :

```powershell
git push -u origin feat/salma-export-pdf
```

Les fois suivantes, simplement :

```powershell
git push
```

**⑥ Ouvrir une Pull Request**

1. Allez sur <https://github.com/BADGOAST/IMMOBILI>.
2. Un bandeau jaune propose **Compare & pull request** : cliquez dessus.
   (Sinon : onglet **Pull requests** → **New pull request** → *base* : `main`, *compare* : votre branche.)
3. Donnez un titre clair et expliquez ce que vous avez fait et comment le tester.
4. À droite, dans **Reviewers**, choisissez un collègue → **Create pull request**.

**⑦ Relecture**

Le relecteur ouvre l'onglet **Files changed**. Il peut commenter des lignes, puis cliquer sur **Review changes** →
**Approve** (c'est bon) ou **Request changes** (à corriger).
Pour corriger, l'auteur reste sur sa branche, refait ③ ④ ⑤ : la PR se met à jour toute seule.

**⑧ Fusionner (merge)**

Une fois la PR approuvée : bouton **Merge pull request** (ou **Squash and merge** pour regrouper tous les commits en un seul) →
**Confirm merge**. Cliquez ensuite sur **Delete branch** : la branche n'est plus utile sur GitHub.

**⑨ Revenir sur `main` et nettoyer**

```powershell
git checkout main
git pull
git branch -d feat/salma-export-pdf
```

Après un pull, si `composer.json`, `package.json` ou `database/migrations/` ont changé, relancez :
`composer install`, `npm install`, `php artisan migrate`.

### 6.4 Mettre votre branche à jour pendant que `main` avance

Si un collègue a fusionné quelque chose dans `main` pendant que vous travaillez :

```powershell
git checkout main
git pull
git checkout feat/salma-export-pdf
git merge main
```

Si Git ne signale aucun conflit, envoyez le résultat avec `git push`.

### 6.5 Résoudre un conflit

Git affiche `CONFLICT (content): Merge conflict in ...`. Ouvrez le fichier indiqué, vous verrez :

```text
<<<<<<< HEAD
votre version
=======
la version de main
>>>>>>> main
```

1. Gardez la bonne version (ou un mélange des deux) et **supprimez les trois lignes de marqueurs**
   `<<<<<<<`, `=======` et `>>>>>>>`. VS Code propose aussi les boutons *Accept Current / Accept Incoming / Accept Both*.
2. Puis :

   ```powershell
   git add .
   git commit -m "merge: main dans feat/salma-export-pdf"
   git push
   ```

En cas de doute, `git merge --abort` annule la fusion et vous ramène à l'état d'avant.

### 6.6 Commandes de secours

| Besoin | Commande |
|---|---|
| Voir sur quelle branche je suis | `git branch` |
| Voir l'historique | `git log --oneline --graph -15` |
| Annuler les modifications d'un fichier pas encore commité | `git restore chemin/du/fichier` |
| Retirer un fichier de `git add` | `git restore --staged chemin/du/fichier` |
| Corriger le message du dernier commit (pas encore poussé) | `git commit --amend -m "nouveau message"` |
| Mettre de côté un travail en cours | `git stash` puis, plus tard, `git stash pop` |
| Récupérer la branche d'un collègue | `git fetch` puis `git checkout nom-de-sa-branche` |

> N'utilisez jamais `git push --force` sur `main`.

---

## 7. Problèmes fréquents

| Problème | Solution |
|---|---|
| `Your PHP version (8.2.x) does not satisfy that requirement` | Le PHP de XAMPP est utilisé : refaites l'étape 3.1 (`C:\php84` en haut du `Path`). |
| `could not find driver` | Dans `C:\php84\php.ini`, la ligne `extension=pdo_mysql` a encore un `;`. |
| `SQLSTATE[HY000] [2002]` ou connexion refusée | MySQL n'est pas démarré dans XAMPP, ou le port n'est pas 3306. |
| `Unknown database 'sommeil_erp_db'` | Créez la base dans phpMyAdmin (étape 3.4). |
| `No application encryption key has been specified` | `php artisan key:generate` |
| Page blanche ou `Vite manifest not found` | `npm run build`, puis supprimez `public\hot` s'il existe. |
| Les changements ne s'affichent pas | `php artisan optimize:clear`, puis rechargez avec `Ctrl + F5`. |
| Le port 3306 est déjà utilisé | Un autre MySQL tourne sur le PC : arrêtez-le, ou changez le port dans XAMPP et dans `DB_PORT`. |
| `Permission denied` / `Repository not found` au `push` | Votre compte GitHub n'a pas encore accès au dépôt : demandez une invitation de collaborateur. |

---

## 8. Autre méthode : Laravel Sail (Linux)

Sur Linux avec Docker, le projet tourne avec Laravel Sail (MariaDB 11 fournie par `compose.yaml`) :

```bash
cp .env.example .env    # puis DB_CONNECTION=mariadb, DB_HOST=mariadb, DB_USERNAME=sail, DB_PASSWORD=password
./vendor/bin/sail up -d
./vendor/bin/sail artisan key:generate
./vendor/bin/sail artisan migrate --seed --seeder=SommeilErpSeeder
./vendor/bin/sail npm install
./vendor/bin/sail npm run build
```

(La première fois, `composer install` doit être lancé avant que `vendor/bin/sail` existe.)
Le Git (partie 6) fonctionne exactement pareil.
