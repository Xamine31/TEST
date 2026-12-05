-- V6 : compatible avec les données existantes. À exécuter UNE FOIS après la V4/V5.
-- Laisser la galerie publique en lecture, les écritures restent protégées par les RLS V4.
BEGIN;
ALTER TABLE public.gallery DROP CONSTRAINT IF EXISTS gallery_section_check;
ALTER TABLE public.gallery ADD CONSTRAINT gallery_section_check CHECK (
 section IN ('hero','accueil','oran','marseille','formations')
 OR section ~ '^formation:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
);
COMMIT;
