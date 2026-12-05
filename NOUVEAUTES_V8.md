# V8 — Photos dans les formulaires

- **Prestations** : menu Prestations → Ajouter / Modifier → photos avec aperçu, suppression et mise à jour des légendes. Les photos s’affichent aussi sur la page du salon.
- **Formations** : menu Formations → Ajouter / Modifier → photos avec aperçu, suppression et mise à jour des légendes. Les photos s’affichent dans la fiche formation.
- **Photos & contenu** : réservé à la photo d’accueil, la galerie accueil et aux réalisations d’Oran et Marseille, avec aperçu avant publication et agrandissement des images déjà publiées.
- Pour modifier une photo, supprimer l’ancienne et importer sa remplaçante, ou modifier sa légende depuis le formulaire.

## Migration à appliquer

Sur ta base Supabase V7, ouvre **SQL Editor** puis exécute **supabase/MIGRATION_V8_PHOTOS_FORMULAIRES.sql**. Ce script étend seulement la contrainte `gallery_section_check`, sans vider les tables. Les politiques RLS et le bucket `site-gallery` doivent déjà avoir été configurés avec la V4/V6.

Déploie ensuite tous les fichiers sur GitHub Pages et conserve les valeurs publiques de `js/config.js`.

Le téléchargement des images nécessite une connexion administrateur et des permissions Supabase Storage fonctionnelles. Les images publiées sont publiques : n’ajoute pas de photos sans autorisation des personnes concernées.
