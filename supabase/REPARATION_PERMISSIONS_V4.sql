-- Bauté les trois nnn — V4: réparation permissions sans supprimer de données.
-- À lancer APRÈS schema.sql et MIGRATION_v2_vers_v3.sql (si appliquée).
-- Ne crée PAS de compte admin automatiquement.
begin;
create table if not exists public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Les rôles API ont besoin de privilèges SQL ET des règles RLS.
grant usage on schema public to anon, authenticated;
grant select on public.locations, public.site_settings, public.services, public.trainings, public.gallery, public.site_content to anon, authenticated;
grant select on public.bookings, public.blocked_times, public.admin_users to authenticated;
grant insert, update, delete on public.services, public.trainings, public.gallery, public.site_content, public.blocked_times to authenticated;
grant update on public.bookings, public.locations, public.site_settings to authenticated;
grant delete on public.bookings to authenticated;
-- Ne jamais accorder de DML sur admin_users aux clients web.
revoke insert, update, delete on public.admin_users from anon, authenticated;
revoke all on public.bookings, public.blocked_times from anon;

alter table public.admin_users enable row level security;
alter table public.locations enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.blocked_times enable row level security;
alter table public.trainings enable row level security;
alter table public.gallery enable row level security;
alter table public.site_content enable row level security;
-- Remplacer uniquement nos politiques, si une précédente installation les a oubliées.
drop policy if exists admins_self_read on public.admin_users;
create policy admins_self_read on public.admin_users for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists locations_public_read on public.locations;
create policy locations_public_read on public.locations for select to anon,authenticated using(true);
drop policy if exists locations_admin_update on public.locations;
create policy locations_admin_update on public.locations for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists settings_public_read on public.site_settings;
create policy settings_public_read on public.site_settings for select to anon,authenticated using(true);
drop policy if exists settings_admin_update on public.site_settings;
create policy settings_admin_update on public.site_settings for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists services_public_read on public.services;
create policy services_public_read on public.services for select to anon,authenticated using(active);
drop policy if exists services_admin_read on public.services;
create policy services_admin_read on public.services for select to authenticated using(public.is_admin());
drop policy if exists services_admin_insert on public.services;
create policy services_admin_insert on public.services for insert to authenticated with check(public.is_admin());
drop policy if exists services_admin_update on public.services;
create policy services_admin_update on public.services for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists services_admin_delete on public.services;
create policy services_admin_delete on public.services for delete to authenticated using(public.is_admin());
drop policy if exists bookings_admin_read on public.bookings;
create policy bookings_admin_read on public.bookings for select to authenticated using(public.is_admin());
drop policy if exists bookings_admin_update on public.bookings;
create policy bookings_admin_update on public.bookings for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists bookings_admin_delete on public.bookings;
create policy bookings_admin_delete on public.bookings for delete to authenticated using(public.is_admin());
drop policy if exists blocks_admin_read on public.blocked_times;
create policy blocks_admin_read on public.blocked_times for select to authenticated using(public.is_admin());
drop policy if exists blocks_admin_insert on public.blocked_times;
create policy blocks_admin_insert on public.blocked_times for insert to authenticated with check(public.is_admin());
drop policy if exists blocks_admin_delete on public.blocked_times;
create policy blocks_admin_delete on public.blocked_times for delete to authenticated using(public.is_admin());
drop policy if exists trainings_public_read on public.trainings;
create policy trainings_public_read on public.trainings for select to anon,authenticated using(active);
drop policy if exists trainings_admin_read on public.trainings;
create policy trainings_admin_read on public.trainings for select to authenticated using(public.is_admin());
drop policy if exists trainings_admin_insert on public.trainings;
create policy trainings_admin_insert on public.trainings for insert to authenticated with check(public.is_admin());
drop policy if exists trainings_admin_update on public.trainings;
create policy trainings_admin_update on public.trainings for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists trainings_admin_delete on public.trainings;
create policy trainings_admin_delete on public.trainings for delete to authenticated using(public.is_admin());
drop policy if exists gallery_public_read on public.gallery;
create policy gallery_public_read on public.gallery for select to anon,authenticated using(true);
drop policy if exists gallery_admin_insert on public.gallery;
create policy gallery_admin_insert on public.gallery for insert to authenticated with check(public.is_admin());
drop policy if exists gallery_admin_update on public.gallery;
create policy gallery_admin_update on public.gallery for update to authenticated using(public.is_admin()) with check(public.is_admin());
drop policy if exists gallery_admin_delete on public.gallery;
create policy gallery_admin_delete on public.gallery for delete to authenticated using(public.is_admin());
drop policy if exists content_public_read on public.site_content;
create policy content_public_read on public.site_content for select to anon,authenticated using(true);
drop policy if exists content_admin_insert on public.site_content;
create policy content_admin_insert on public.site_content for insert to authenticated with check(public.is_admin());
drop policy if exists content_admin_update on public.site_content;
create policy content_admin_update on public.site_content for update to authenticated using(public.is_admin()) with check(public.is_admin());
-- Storage: les photos sont publiques, seule l'administration peut écrire.
grant usage on schema storage to authenticated;
-- Les droits standard Supabase Storage ne doivent pas être élargis aux visiteurs.
drop policy if exists gallery_storage_read on storage.objects;
create policy gallery_storage_read on storage.objects for select to anon,authenticated using(bucket_id='site-gallery');
drop policy if exists gallery_upload_admin on storage.objects;
create policy gallery_upload_admin on storage.objects for insert to authenticated with check(bucket_id='site-gallery' and public.is_admin());
drop policy if exists gallery_edit_admin on storage.objects;
create policy gallery_edit_admin on storage.objects for update to authenticated using(bucket_id='site-gallery' and public.is_admin()) with check(bucket_id='site-gallery' and public.is_admin());
drop policy if exists gallery_delete_admin on storage.objects;
create policy gallery_delete_admin on storage.objects for delete to authenticated using(bucket_id='site-gallery' and public.is_admin());
commit;
-- Contrôle après connexion admin : SELECT public.is_admin(); dans SQL Editor
-- n'utilise pas le JWT de l'utilisateur web et renvoie généralement false : ce n'est PAS un test valide de la session.
