-- Étape 1 : Dashboard Supabase > Authentication > Users > Add user
-- Créer le compte avec une adresse e-mail et un mot de passe solide.
-- Étape 2 : remplacer UNIQUEMENT l'adresse ci-dessous.
-- Étape 3 : exécuter dans SQL Editor avec le rôle postgres (éditeur Supabase).
-- Ce script NE change PAS le mot de passe et ne crée PAS auth.users.
insert into public.admin_users (user_id)
select id from auth.users
where email = 'VOTRE_EMAIL_ADMIN@example.com'
on conflict (user_id) do nothing;

-- Vérifier : la requête doit afficher une ligne pour le compte choisi.
select u.id,u.email,(a.user_id is not null) as admin_actif
from auth.users u left join public.admin_users a on a.user_id=u.id
where u.email = 'VOTRE_EMAIL_ADMIN@example.com';
