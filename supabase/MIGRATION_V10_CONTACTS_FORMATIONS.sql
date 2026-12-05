-- V10 - mise à jour additive, conserve les coordonnées et réservations existantes.
BEGIN;
ALTER TABLE public.locations ADD COLUMN IF NOT EXISTS social_links jsonb NOT NULL DEFAULT '{}'::jsonb;
-- L'administration peut modifier seulement les salons si la fonction is_admin() renvoie true.
GRANT SELECT ON public.locations, public.site_settings, public.trainings TO anon, authenticated;
GRANT UPDATE ON public.locations, public.site_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trainings TO authenticated;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS locations_public_read ON public.locations;
CREATE POLICY locations_public_read ON public.locations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS locations_admin_update ON public.locations;
CREATE POLICY locations_admin_update ON public.locations FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS settings_public_read ON public.site_settings;
CREATE POLICY settings_public_read ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS settings_admin_update ON public.site_settings;
CREATE POLICY settings_admin_update ON public.site_settings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS trainings_public_read ON public.trainings;
CREATE POLICY trainings_public_read ON public.trainings FOR SELECT TO anon, authenticated USING (active = true);
DROP POLICY IF EXISTS trainings_admin_read ON public.trainings;
CREATE POLICY trainings_admin_read ON public.trainings FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS trainings_admin_insert ON public.trainings;
CREATE POLICY trainings_admin_insert ON public.trainings FOR INSERT TO authenticated WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS trainings_admin_update ON public.trainings;
CREATE POLICY trainings_admin_update ON public.trainings FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS trainings_admin_delete ON public.trainings;
CREATE POLICY trainings_admin_delete ON public.trainings FOR DELETE TO authenticated USING (public.is_admin());
COMMIT;
-- Diagnostic : vérifier que les formations sont bien publiées (active=true).
SELECT title, active, category FROM public.trainings ORDER BY sort_order, title;
