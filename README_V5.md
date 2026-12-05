# Bauté les trois nnn — V5 | Noir, blanc & doré

Cette archive est une évolution **visuelle** de la V4, avec des animations progressives, tout en conservant les fonctionnalités GitHub Pages et Supabase.

## Design
- Blanc cassé pour les sections et formulaires, noir charbon pour les en-têtes et certains blocs, détails dorés.
- Cartes de prestations à effet de survol, transitions des boutons, décor photo en arche et apparitions au défilement.
- Version responsive mobile, tablette et ordinateur ; animations réduites si le visiteur active « Réduire les animations ».
- Menu administrateur noir, contenu d'administration blanc et graphiques/textes contrastés.

## Déploiement d'une V4 existante (le plus simple)
1. Faire une sauvegarde de la base Supabase (et du dépôt avant remplacement).
2. Remplacer les fichiers du dépôt GitHub par ceux de cette archive en conservant les valeurs déjà renseignées dans `js/config.js` (le ZIP laisse ce fichier vide).
3. Laisser GitHub Pages redéployer la branche `main` / `/(root)`.
4. Effectuer un rechargement complet du navigateur et tester les réservations et l'admin.

**Aucune nouvelle migration SQL n'est nécessaire pour le changement de thème V4 → V5.** Les scripts SQL de la V4 sont inclus pour l'installation ou la réparation éventuelle, mais **ne pas les relancer uniquement pour changer le design**.

## Supabase
Dans `js/config.js`, renseigner l'URL de projet et la clé `publishable`/`anon` uniquement. Ne jamais mettre une clé `service_role`, `secret` ou un mot de passe dans le dépôt.

Pour donner les droits admin à un utilisateur existant :
```sql
insert into public.admin_users (user_id)
select id from auth.users where email = 'TON-EMAIL@example.com'
on conflict (user_id) do nothing;
```
Le compte est d'abord créé dans Supabase > Authentication > Users. Pour réparer la politique RLS de la V4 sur une ancienne installation, lire `GUIDE_ADMIN_ET_PERMISSIONS.md` avant d'exécuter `supabase/REPARATION_PERMISSIONS_V4.sql`.

## Discrétion de l'administration
Le site public ne comporte pas de lien admin. Son adresse `/admin/` reste techniquement publique sur GitHub Pages, mais l'accès aux données et opérations est contrôlé par Supabase Auth et les règles RLS. Ne pas traiter une URL non affichée comme une sécurité.

## Limites
Les réservations, galeries et fonctions Supabase nécessitent des identifiants valides et une base correctement initialisée. Les contenus et prix de démonstration doivent être validés. Les tests de Supabase réels restent à faire sur ton projet.

## Fichiers modifiés pour le thème
- `assets/theme-v5.css` : nouvelles couleurs, composants, responsive, transitions.
- `js/motion-v5.js` : animations au défilement et confort du menu mobile.
- Toutes les pages HTML chargent ces deux fichiers.
