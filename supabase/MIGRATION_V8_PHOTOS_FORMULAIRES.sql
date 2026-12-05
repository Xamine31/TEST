-- V8 : conserver toutes les photos existantes et autoriser les galeries par prestation.
-- À exécuter APRÈS la migration V6. Aucune table supprimée.
BEGIN;
ALTER TABLE public.gallery DROP CONSTRAINT IF EXISTS gallery_section_check;
ALTER TABLE public.gallery ADD CONSTRAINT gallery_section_check CHECK (
 section IN ('hero','accueil','oran','marseille','formations')
 OR section ~ '^(formation|service):[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
);
COMMIT;
