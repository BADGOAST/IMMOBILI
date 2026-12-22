# SOMMEIL-ERP v2 : backend Laravel (MariaDB)

À décompresser à la racine du projet IMMOBILI (`unzip -o sommeil-backend-v2.zip -d /mnt/data/projets/laravel/IMMOBILI`).

- `database/migrations/2026_12_22_000001_create_sommeil_erp_v2_tables.php` : 14 tables + colonnes rôle dans `users`.
- `database/seeders/SommeilErpSeeder.php` : données de démo et 4 comptes (mot de passe `Sommeil2026!`).
  admin@atelier-sommeil.ma (admin), karim@ (atelier), salma@ (commercial), omar@ (achats).
- `routes/api.php` : 69 routes `/api/v1/...` (68 du dossier + restauration des matières).
- `app/Http/Controllers/Api/V1/*` : un contrôleur par module.
- `app/Support/*` : format de réponse, règles de stock, PDF, conversion en JSON camelCase.
- `app/Http/Middleware/*` : jeton d'accès, rôles, réponses JSON.
- `app/Models/User.php` : remplace le modèle par défaut (ajout de HasApiTokens et du rôle).

Corrections du dossier technique déjà intégrées : stock_id/qty sur order_lines, réception partielle (received_qty),
paymentMethod obligatoire, devis créé en Brouillon, montants cachés aux rôles atelier et achats, jetons de rafraîchissement révocables.
