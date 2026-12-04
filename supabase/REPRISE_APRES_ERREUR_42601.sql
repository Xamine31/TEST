-- A utiliser uniquement si les tables initiales ont bien ete creees avant l erreur.

create or replace function public.create_booking(p_service_id uuid,p_start_at timestamptz,p_customer_name text,p_customer_phone text,p_customer_email text default '')
 returns uuid language plpgsql security definer set search_path = '' as $$
declare loc record; saved_id uuid; booking_local_time timestamp;
begin
 select l.id,l.timezone,s.duration_minutes into loc from public.services s join public.locations l on l.id=s.location_id where s.id=p_service_id and s.active;
 if not found then raise exception 'Prestation non disponible.';end if;
 if length(trim(coalesce(p_customer_name,''))) not between 2 and 100 or length(trim(coalesce(p_customer_phone,''))) not between 6 and 30 or length(coalesce(p_customer_email,''))>200 then raise exception 'Coordonnées invalides.';end if;
 if p_start_at is null or p_start_at < now()+interval '2 hours' then raise exception 'Créneau indisponible.';end if;
 booking_local_time := p_start_at at time zone loc.timezone;
 if not exists(select 1 from public.available_slots(p_service_id,booking_local_time::date) where slot_start=p_start_at) then raise exception 'Créneau indisponible.';end if;
 insert into public.bookings(location_id,service_id,start_at,end_at,customer_name,customer_phone,customer_email)
 values(loc.id,p_service_id,p_start_at,p_start_at+make_interval(mins=>loc.duration_minutes),trim(p_customer_name),trim(p_customer_phone),trim(coalesce(p_customer_email,''))) returning id into saved_id;
 return saved_id;
 exception when exclusion_violation then raise exception 'Créneau indisponible.';
end;$$;

revoke all on function public.available_slots(uuid,date) from public;
revoke all on function public.create_booking(uuid,timestamptz,text,text,text) from public;
grant execute on function public.available_slots(uuid,date) to anon,authenticated;
grant execute on function public.create_booking(uuid,timestamptz,text,text,text) to anon,authenticated;

-- Étape à effectuer APRÈS création du compte via Supabase > Authentication > Users :
-- insert into public.admin_users(user_id)
-- select id from auth.users where email='VOTRE_EMAIL_ADMIN@example.com';


-- VERSION 3 : extensions pour administration multipage, formations, galerie et plages bloquées.
-- Le fichier schema.sql complet est prévu pour un PROJET SUPABASE NEUF.
alter table public.locations add column weekly_hours jsonb not null default '{"1":{"open":false,"start":"09:00","end":"18:00"},"2":{"open":true,"start":"09:00","end":"18:00"},"3":{"open":true,"start":"09:00","end":"18:00"},"4":{"open":true,"start":"09:00","end":"18:00"},"5":{"open":true,"start":"09:00","end":"18:00"},"6":{"open":true,"start":"09:00","end":"18:00"},"7":{"open":false,"start":"09:00","end":"18:00"}}'::jsonb;
create table public.blocked_times (
 id uuid primary key default gen_random_uuid(),
 location_id uuid not null references public.locations(id) on delete cascade,
 start_at timestamptz not null,
 end_at timestamptz not null,
 reason text not null default '',
 created_at timestamptz not null default now(),
 constraint block_order check(end_at>start_at)
);
create index blocked_times_location_period on public.blocked_times(location_id,start_at,end_at);
create table public.trainings (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(title) between 2 and 140),
 category text not null default 'Coiffure',
 description text not null default '',
 price_label text not null default 'Sur demande',
 duration_label text not null default 'À préciser',
 place_label text not null default 'À préciser',
 active boolean not null default true,
 sort_order integer not null default 0
);
create table public.gallery (
 id uuid primary key default gen_random_uuid(),
 section text not null check(section in ('accueil','oran','marseille','formations')),
 image_url text not null,
 storage_path text not null unique,
 alt text not null,
 sort_order integer not null default 0,
 created_at timestamptz not null default now()
);
create table public.site_content (
 key text primary key,
 label text not null,
 value text not null default ''
);
insert into public.site_content(key,label,value) values
 ('home_intro','Accueil · Introduction','Salons de coiffure à Oran et à Marseille. Une école de formation professionnelle dédiée à la coiffure et à l’esthétique.'),
 ('home_tagline','Accueil · Signature','Deux villes · Une même signature d’élégance'),
 ('training_intro','Formations · Introduction','Une école de formation professionnelle pour apprendre, pratiquer et développer vos compétences en coiffure et esthétique.'),
 ('oran_intro','Oran · Texte de présentation','Découvrez nos prestations de coiffure et choisissez votre rendez-vous à Oran.'),
 ('marseille_intro','Marseille · Texte de présentation','Découvrez nos prestations de coiffure et choisissez votre rendez-vous à Marseille.');
insert into public.trainings(title,category,description,price_label,duration_label,place_label,sort_order) values
 ('Formation coiffure','Coiffure','Coupe, mise en forme, colorimétrie et accompagnement vers la pratique professionnelle.','Sur demande','À préciser','À confirmer',1),
 ('Formation esthétique','Esthétique','Fondamentaux de l’esthétique, protocoles de soin et accueil client.','Sur demande','À préciser','À confirmer',2);
alter table public.blocked_times enable row level security;
alter table public.trainings enable row level security;
alter table public.gallery enable row level security;
alter table public.site_content enable row level security;
create policy blocks_admin_read on public.blocked_times for select to authenticated using(public.is_admin());
create policy blocks_admin_insert on public.blocked_times for insert to authenticated with check(public.is_admin());
create policy blocks_admin_delete on public.blocked_times for delete to authenticated using(public.is_admin());
create policy trainings_public_read on public.trainings for select to anon,authenticated using(active);
create policy trainings_admin_read on public.trainings for select to authenticated using(public.is_admin());
create policy trainings_admin_insert on public.trainings for insert to authenticated with check(public.is_admin());
create policy trainings_admin_update on public.trainings for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy trainings_admin_delete on public.trainings for delete to authenticated using(public.is_admin());
create policy gallery_public_read on public.gallery for select to anon,authenticated using(true);
create policy gallery_admin_insert on public.gallery for insert to authenticated with check(public.is_admin());
create policy gallery_admin_update on public.gallery for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy gallery_admin_delete on public.gallery for delete to authenticated using(public.is_admin());
create policy content_public_read on public.site_content for select to anon,authenticated using(true);
create policy content_admin_insert on public.site_content for insert to authenticated with check(public.is_admin());
create policy content_admin_update on public.site_content for update to authenticated using(public.is_admin()) with check(public.is_admin());
-- Storage public for images (all uploads/removals restricted to admins).
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('site-gallery','site-gallery',true,5242880,array['image/jpeg','image/png','image/webp']);
create policy gallery_storage_read on storage.objects for select to anon,authenticated using(bucket_id='site-gallery');
create policy gallery_upload_admin on storage.objects for insert to authenticated with check(bucket_id='site-gallery' and public.is_admin());
create policy gallery_edit_admin on storage.objects for update to authenticated using(bucket_id='site-gallery' and public.is_admin()) with check(bucket_id='site-gallery' and public.is_admin());
create policy gallery_delete_admin on storage.objects for delete to authenticated using(bucket_id='site-gallery' and public.is_admin());

-- Admin-only function: local time -> actual UTC instants using timezone of the salon.
create or replace function public.admin_add_block(p_location_id uuid,p_local_start timestamp,p_local_end timestamp,p_reason text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare tz text; new_id uuid;
begin
 if not public.is_admin() then raise exception 'Accès interdit.'; end if;
 select timezone into tz from public.locations where id=p_location_id;
 if tz is null then raise exception 'Salon introuvable.'; end if;
 if p_local_end<=p_local_start or p_local_end>p_local_start+interval '60 days' then raise exception 'Période invalide.'; end if;
 insert into public.blocked_times(location_id,start_at,end_at,reason)
 values(p_location_id,p_local_start at time zone tz,p_local_end at time zone tz,left(coalesce(p_reason,''),200)) returning id into new_id;
 return new_id;
end;$$;
revoke all on function public.admin_add_block(uuid,timestamp,timestamp,text) from public;
grant execute on function public.admin_add_block(uuid,timestamp,timestamp,text) to authenticated;

-- Available slots honor admin-managed weekly schedule and blocked periods.
create or replace function public.available_slots(p_service_id uuid,p_day date)
 returns table(slot_start timestamptz)
 language plpgsql stable security definer set search_path = '' as $$
declare loc record; day_rule jsonb; start_clock time; end_clock time; start_local timestamp; slot timestamptz; finish_at timestamptz;
begin
 select l.id,l.timezone,l.weekly_hours,s.duration_minutes into loc
 from public.services s join public.locations l on l.id=s.location_id
 where s.id=p_service_id and s.active=true;
 if not found or p_day < (now() at time zone loc.timezone)::date or p_day > (now() at time zone loc.timezone)::date + 90 then return;end if;
 day_rule:=loc.weekly_hours->(extract(isodow from p_day)::int)::text;
 if coalesce(day_rule->>'open','false')<>'true' then return;end if;
 start_clock:=(day_rule->>'start')::time;
 end_clock:=(day_rule->>'end')::time;
 if start_clock is null or end_clock is null or end_clock<=start_clock then return;end if;
 for start_local in select generate_series(p_day+start_clock,p_day+end_clock-make_interval(mins=>loc.duration_minutes),interval '30 minutes') loop
  slot:=start_local at time zone loc.timezone;
  finish_at:= (start_local+make_interval(mins=>loc.duration_minutes)) at time zone loc.timezone;
  if slot < now()+interval '2 hours' then continue;end if;
  if not exists(select 1 from public.bookings b where b.location_id=loc.id and b.status in ('pending','confirmed') and tstzrange(b.start_at,b.end_at,'[)') && tstzrange(slot,finish_at,'[)') )
   and not exists(select 1 from public.blocked_times blk where blk.location_id=loc.id and tstzrange(blk.start_at,blk.end_at,'[)') && tstzrange(slot,finish_at,'[)')) then
    slot_start:=slot;return next;
  end if;
 end loop;
end;$$;
-- Existing create_booking calls available_slots, so the same constraints apply when submitting.
