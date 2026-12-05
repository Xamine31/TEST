# V6 — Bauté les trois nnn · Noir, blanc & doré

## Nouveautés

- Accueil avec bandeau noir supplémentaire, photo principale téléversable depuis `admin/photos.html` (section **Photo principale de l'accueil**) ; si aucune nouvelle photo n'est présente, la façade d'origine reste affichée.
- Interface mobile renforcée et bandeau de l'administration retravaillé.
- Suppression du menu **Paramètres** (et de `admin/parametres.html`).
- Prestations : `admin/prestations.html` (liste) et `admin/prestation-editor.html` (création / modification).
- Formations : `admin/formations.html` (liste) et `admin/formation-editor.html` (création / modification).
- Détails de formation : `formation-detail.html?id=UUID` avec description longue et galerie propre à la formation.
- Galeries des deux salons renommées **Nos réalisations**. Les images se publient depuis `admin/photos.html` dans **Résultats · Salon Oran** ou **Résultats · Salon Marseille**.
- Fonction Edge Supabase de notifications par e-mail, **à activer manuellement** avec Resend. Lire `GUIDE_NOTIFICATIONS_V6.md`.

## Mise à jour depuis V4 / V5 (sans perdre de données)

1. Sauvegarder le contenu de votre `js/config.js` et effectuer une sauvegarde Supabase.
2. Dans le **SQL Editor Supabase**, exécuter **seulement** `supabase/MIGRATION_V6_GALERIES.sql` (une fois). Cette migration élargit la contrainte `gallery.section` ; elle ne supprime ni réservation ni prestation.
3. Remplacer les fichiers du dépôt GitHub par la V6 (ou synchroniser votre branche) ; conserver/remettre votre `js/config.js`. **Ne jamais pousser de clé `service_role`, ni de secret e-mail.**
4. Vérifier les liens publics et l'admin sur mobile, tester l'ajout d'une photo, l'édition d'une prestation, puis d'une formation et l'affichage de sa page dédiée.
5. Si besoin d'e-mails automatiques, suivre `GUIDE_NOTIFICATIONS_V6.md`. Cette configuration est indépendante du déploiement GitHub Pages.

## Administrateur

URL directe `https://UTILISATEUR.github.io/DEPOT/admin/` ; **aucun lien admin dans le site public**. L'adresse n'est pas secrète : seules la connexion Supabase et les politiques RLS protègent l'écriture et les données de l'administration. Pour créer un admin, voir `GUIDE_ADMIN_ET_PERMISSIONS.md`.

## Remarques

- Les photos de formation restent visibles dans la page de détails tant que la formation est publiée. Pour remplacer l'image de l'accueil, ajouter une nouvelle image dans le groupe **Photo principale de l'accueil** ; supprimer les anciennes depuis l'admin si nécessaire.
- L'envoi automatique d'e-mails n'est pas fonctionnel sans clé Resend, domaine vérifié, secrets de fonction et webhook. La V6 ne garantit pas la délivrabilité.
- La galerie repose sur un bucket de stockage Supabase déjà créé et des politiques RLS/Storage V4 opérationnelles.
- Le code statique est compatible GitHub Pages et ne requiert aucune installation `npm`.
