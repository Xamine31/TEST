# Correction erreur 42P07 / blocked_times

1. Ouvrir le SQL Editor Supabase.
2. Copier tout le fichier `MIGRATION_v2_vers_v3.sql` corrigé.
3. Exécuter le script **une seule fois** (il peut aussi être réexécuté sans dupliquer les formations d’exemple, les lignes de site_content ou les politiques).
4. Ne pas supprimer `blocked_times`, ni relancer `schema.sql` sur une base en production.

Les CREATE TABLE/INDEX IF NOT EXISTS ne mettent pas à jour la structure si des objets homonymes existent déjà.
