-- V9 : ajout des liens sociaux, sans suppression de données.
-- À exécuter UNE FOIS après installation de la V8.
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS instagram_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS tiktok_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS youtube_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS snapchat_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS pinterest_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS linkedin_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS other_social_url text NOT NULL DEFAULT '';
-- Les anciennes photos de prestations restent stockées, mais ne sont plus affichées.
-- Pour éviter toute perte involontaire, elles ne sont PAS supprimées automatiquement.
