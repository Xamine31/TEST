# Version V9 : voir `NOUVEAUTES_V9.md` avant déploiement.

# Version actuelle : V5 blanc / noir / doré

**Lire `README_V5.md` en priorité**. Les sections ci-dessous décrivent les fonctionnalités de base héritées de V4.

# Bauté les trois nnn — V4 clair et sécurisé

**Commencez par `GUIDE_ADMIN_ET_PERMISSIONS.md`** pour les changements de thème, le compte administrateur, la réparation Supabase et la publication GitHub Pages.

# Bauté les trois nnn — version 3

Site **mobile-first** noir et doré pour Oran (DZD) et Marseille (EUR), avec réservation, calendrier, WhatsApp formations, galeries et **8 véritables pages d'administration**. Hébergement : GitHub Pages (HTML/CSS/JavaScript sans compilation) ; backend : Supabase.

## Pages publiques

- `index.html` : accueil ; texte éditable ; galerie
- `salon-oran.html` : prestations DZD, calendrier, réservation et galerie Oran
- `salon-marseille.html` : prestations EUR, calendrier, réservation et galerie Marseille
- `formations.html` : formations modifiables depuis l'admin, tarifs ou mentions libres, contact WhatsApp configurable et galerie
- `contact.html` : adresses, téléphones, Google Maps, Facebook, WhatsApp
- `mentions-legales.html` : modèle à compléter

## Administration (authentification Supabase Auth + RLS)

- `admin/index.html` : indicateurs et prochaines réservations
- `admin/prestations.html` : ajout, modification, suppression, masquage, prix et durée par salon
- `admin/reservations.html` : filtrage par ville, date et statut, confirmation/annulation
- `admin/salons.html` : coordonnées, horaires réellement utilisés par le calendrier et blocages (congés, fermetures, créneaux)
- `admin/formations.html` : catalogue complet de formations avec descriptif, durée, tarif, lieu et visibilité
- `admin/photos.html` : téléchargement et suppression des images dans Supabase Storage et modification des textes du site
- `admin/contacts.html` : contact général, Facebook, numéro WhatsApp formation et consultation des coordonnées des salons
- `admin/parametres.html` : état et informations de configuration du projet

La page `admin.html` redirige vers `admin/index.html` pour compatibilité avec les anciens liens.

## Installation sur un projet Supabase **NEUF**

1. Sur [Supabase](https://supabase.com), créer un projet, puis dans **SQL Editor**, exécuter **tout** `supabase/schema.sql` (une fois seulement sur des tables vierges). Ce script crée tables, données d'illustration, fonctions RPC, contraintes de non-chevauchement, politiques RLS et bucket `site-gallery`.
2. Dans **Authentication > Users**, ajouter un utilisateur administrateur (adresse e-mail + mot de passe) et, dans SQL Editor, exécuter (en remplaçant l'e-mail) :
   ```sql
   insert into public.admin_users(user_id)
   select id from auth.users where email = 'MON-EMAIL-ADMIN@example.com'
   on conflict do nothing;
   ```
3. Dans `js/config.js`, renseigner l'URL de projet et la clé **publishable / anon**. Ne jamais publier de clé **service_role / secret**, ni de mot de passe.
4. Déposer les **fichiers du dossier**, et non le dossier parent, à la racine d'un dépôt GitHub. Dans **Settings > Pages**, sélectionner **Deploy from a branch**, `main`, `/(root)`.
5. Ouvrir `https://UTILISATEUR.github.io/DEPOT/admin/` ou `/admin/index.html`. Connectez-vous et personnalisez les tarifs, horaires, formations, coordonnées, photos et WhatsApp.

### Si vous avez déjà installé la version 2

Exécuter uniquement `supabase/MIGRATION_v2_vers_v3.sql` dans le même projet (ne pas relancer `schema.sql` complet), puis déployer les nouveaux fichiers et conserver les mêmes identifiants `js/config.js`. **Faire une sauvegarde de la base avant toute migration**. Ce script de migration est destiné à une installation de la version 2 fournie avec le précédent ZIP, et non à une base arbitraire.

## Réservations et horaires

- Oran utilise `Africa/Algiers`, Marseille utilise `Europe/Paris`. Toutes les heures sont sauvegardées en `timestamptz` (UTC côté base).
- Les horaires par défaut sont mardi–samedi, 09:00–18:00. L'administrateur peut modifier les jours et les heures, séparément par salon, dans `admin/salons.html` : le calendrier public est mis à jour en temps réel à la prochaine recherche.
- Les périodes bloquées (vacances, pauses, imprévus) sont stockées dans `blocked_times` et exclues par la fonction SQL `available_slots` ; elles ne suppriment pas les réservations déjà existantes.
- Les réservations sont créées au statut `pending`, entre 2 heures et 90 jours à l'avance, par pas de 30 minutes. Une contrainte SQL empêche les réservations actives qui se chevauchent dans un même salon. Les statuts sont modifiables dans l'administration.
- Les informations personnelles des clients ne sont pas publiquement listables. Les visiteurs passent par la fonction `create_booking`. Il n'existe **aucune notification automatique** par WhatsApp, e-mail ou SMS. Les numéros WhatsApp peuvent être laissés vides jusqu'à leur réception.
- Si un salon ferme un jour déjà réservé, contactez le client puis annulez/reprogrammez manuellement sa réservation.

## Images

Dans l'admin, les fichiers JPG, PNG ou WEBP sont limités à **5 Mo** et uploadés dans le bucket public `site-gallery`. Seuls les comptes admin peuvent ajouter et supprimer des fichiers (politiques Supabase Storage). Les images apparaissent sur la page choisie dans une galerie responsive. Ne téléversez que des photos dont vous possédez les droits et avec consentement des personnes photographiées.

## Limites avant lancement réel

- Prestations, durées et tarifs inclus **à titre d'exemple**, à vérifier avant publication.
- Ajoutez une protection anti-spam / rate limiting ou CAPTCHA vérifié côté serveur (p. ex. Supabase Edge Function), particulièrement pour `create_booking`. Les fonctions RPC restent appelables publiquement ; une simple validation JavaScript ne protège pas contre les abus.
- Complétez les mentions légales et politique de confidentialité, le consentement, les règles de conservation et suppression des réservations selon les exigences applicables en France et Algérie.
- Testez tous les fuseaux horaires / changements d'heure, les jours bloqués, les annulations et les réservations concurrentes en environnement de préproduction avant de communiquer publiquement l'URL.
- Aucun paiement en ligne ni notification automatisée n'est inclus.
- Les champs `admin/parametres.html` sont informatifs : l'URL et la clé publique Supabase sont définies dans `js/config.js`, et les droits admin se gèrent dans Supabase.

## Test local

Depuis la racine du dossier :

```bash
python -m http.server 8000
```

Ouvrir http://localhost:8000 (modules JS nécessitant HTTP). La connexion Supabase n'est fonctionnelle qu'après exécution du SQL et configuration des clés.

## Fichiers principaux

- `assets/style.css`, `assets/admin.css` : design public + admin et media queries pour mobile
- `js/booking.js` : calendrier et réservations
- `js/admin-v3.js` : gestion des huit pages admin
- `js/public-v3.js` : contenus, formations et galerie affichés côté public
- `supabase/schema.sql` : schéma complet pour une base neuve
- `supabase/MIGRATION_v2_vers_v3.sql` : mise à jour d'une base v2 existante


## Correction de la migration 42P07 (blocked_times existe déjà)

Si la migration V3 a déjà été lancée en partie, utilisez **supabase/MIGRATION_v2_vers_v3.sql**, corrigée pour être réexécutable. Elle conserve les tables, les prestations, les formations et les réservations existantes. Ne lancez pas `schema.sql` sur une base déjà créée.

**Attention** : cette migration n'est pas un outil de réparation pour des tables préexistantes avec des colonnes différentes. En cas d'autre erreur, copiez le message SQL exact.


## Version 8 — Photos
Consulter [NOUVEAUTES_V8.md](NOUVEAUTES_V8.md) et exécuter la migration `supabase/MIGRATION_V8_PHOTOS_FORMULAIRES.sql`.
