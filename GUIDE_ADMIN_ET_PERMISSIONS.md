# V4 — Déploiement, compte administrateur et permissions

## Couleurs et accès
Le site public est ivoire/blanc, cartes blanches et touches dorées. L’administration est claire avec menu charbon. Aucun lien vers l’administration sur les pages publiques. L’adresse `/admin/` reste techniquement accessible (GitHub Pages est un hébergement statique). La connexion Supabase Auth + le contrôle `admin_users` + les règles RLS protègent les données. Ne prétendez pas que la page HTML elle-même est secrète.

## Si vous aviez déjà installé la V3 (IMPORTANT)
1. Ne réexécutez ni `schema.sql` ni la migration V3 sur une base déjà configurée.
2. Dans Supabase **SQL Editor**, lancez **`supabase/REPARATION_PERMISSIONS_V4.sql`**, script réexécutable qui met à jour les permissions sans supprimer de réservations.
3. Vérifiez que le compte admin existe et figure dans `admin_users` (voir ci-dessous).
4. Mettez tous les fichiers V4 sur GitHub en conservant `js/config.js` avec l’URL et la clé publishable/anon de votre projet.
5. Rechargez les pages en forçant l’actualisation, puis reconnectez-vous à `/admin/`.

## Créer le premier compte admin
1. Ouvrir https://supabase.com/dashboard, choisir le projet.
2. **Authentication > Users > Add user > Create new user**. Indiquer un e-mail personnel contrôlé et un mot de passe fort, puis créer l’utilisateur. Selon les options de l’interface, vérifier/valider l’e-mail du compte.
3. **SQL Editor > New query**. Ouvrir `supabase/CREER_ADMIN_V4.sql`, remplacer les deux occurrences de `VOTRE_EMAIL_ADMIN@example.com` par le vrai e-mail et exécuter.
4. Vérifier que la dernière requête renvoie `admin_actif = true`. Si aucune ligne n’apparaît, l’e-mail saisi n’existe pas dans Authentication > Users.
5. Ouvrir directement `https://UTILISATEUR.github.io/DEPOT/admin/` et se connecter avec le mot de passe du compte. Aucun lien n’est proposé sur les pages publiques.
6. Ne jamais mettre une clé `service_role` ou `sb_secret_*` dans `js/config.js` ou GitHub. Seule la clé publishable ou `anon` est publique.

## Erreurs possibles
- **permission denied for table X** : rôle SQL ou grant manquant. Rejouer `REPARATION_PERMISSIONS_V4.sql` sur le projet utilisé par le site.
- **new row violates row-level security policy** : l’utilisateur est connecté mais n’est pas admin selon `admin_users`, ou la politique RLS est absente.
- **Compte non autorisé** : le compte Auth existe mais pas dans `admin_users` ; exécuter le script `CREER_ADMIN_V4.sql`.
- **relation ... does not exist** : la migration V3 n’a pas fini; réparer la structure avant les permissions.
- **invalid login credentials** : e-mail/mot de passe incorrects, ou compte non validé selon les réglages Auth.
- **image upload forbidden** : vérifier le bucket `site-gallery`, les règles RLS Storage et le compte admin.

## Pour un nouveau projet Supabase
Exécuter `supabase/schema.sql` puis `supabase/MIGRATION_v2_vers_v3.sql` puis `supabase/REPARATION_PERMISSIONS_V4.sql`. Le script de schéma principal de l’archive est hérité de V3; si la migration renvoie une erreur, ne pas effacer de données et relever le message exact.

## Limites de sécurité
GitHub Pages ne peut pas empêcher l’accès au fichier HTML `/admin/` : seulement empêcher son usage sans autorisation. Pour masquer même la page de connexion, il faudrait héberger l’administration derrière un contrôle d’accès côté serveur ou un proxy (non fourni).
La clé `anon` ne donne aucun droit administrateur à elle seule : Supabase RLS reste indispensable.

## Tests à faire
Tester visiteur public sur les pages d’Oran, Marseille, formations, contact. Tester admin connecté : créer une prestation, changer un contact, confirmer une réservation, ajouter une fermeture et uploader une photo. Tester déconnexion et accès admin sans session. Ces tests nécessitent votre projet Supabase; ils ne sont pas exécutés dans cette archive.
