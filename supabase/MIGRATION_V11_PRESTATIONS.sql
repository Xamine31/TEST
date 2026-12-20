-- V11 : import sans suppression ni écrasement des prestations existantes.
-- Durées et tarifs Oran indicatifs, à valider avant utilisation.
begin;
with catalogue(name,description,eur,dzd,minutes,ordre) as (values
('Brushing (avec lavage, shampoing et soins)','Coiffure · À partir de.',10,1500,45,1),
('Coupe brushing','Coiffure · À partir de.',30,3500,60,2),
('Coupe seule','Coiffure · Tarif de la grille.',15,1800,30,3),
('Couleur racine','Coiffure · À partir de.',30,3500,90,4),
('Couleurs tête entière','Coiffure · À partir de.',45,5500,120,5),
('Mèches','Coiffure · À partir de.',80,9500,150,6),
('Balayage','Coiffure · À partir de.',150,16000,180,7),
('Botox','Coiffure · À partir de.',70,8000,120,8),
('Traitement chute et brillance','Coiffure · À partir de.',80,9000,90,9),
('Lissage indien','Coiffure · À partir de.',100,12000,180,10),
('Lissage brésilien','Coiffure · À partir de.',90,11000,180,11),
('Soin de visage basique','Esthétique · Tarif de la grille.',40,4500,60,12),
('Soin de visage profond avec Hydra facial','Esthétique · Tarif de la grille.',55,6500,75,13),
('Soin des pieds','Esthétique · Tarif de la grille.',30,3500,45,14),
('Soin des mains','Esthétique · Tarif de la grille.',20,2500,30,15),
('Épilation sourcils (fil ou cire)','Esthétique · Tarif de la grille.',10,1000,15,16),
('Épilation moustache','Esthétique · Tarif de la grille.',5,500,15,17),
('Épilation visage complet','Esthétique · Tarif de la grille.',25,2500,30,18),
('Épilation aisselles','Esthétique · Tarif de la grille.',10,1000,15,19),
('Épilation bras complet','Esthétique · Tarif de la grille.',20,2000,30,20),
('Épilation jambes complètes','Esthétique · Tarif de la grille.',20,2500,45,21),
('Épilation ventre ou dos','Esthétique · Tarif de la grille.',10,1200,15,22),
('Épilation maillot','Esthétique · Tarif de la grille.',30,3000,30,23),
('Vernis semi-permanent','Esthétique · Tarif de la grille.',20,2500,45,24),
('Gel sur ongle naturel','Esthétique · Tarif de la grille.',30,3500,60,25),
('Gel plus capsule','Esthétique · Tarif de la grille.',35,4000,90,26),
('Dépose (épilation/ongles)','Esthétique · Tarif de la grille.',10,1000,30,27),
('French plus','Ongles & cils · Supplément uniquement, à demander au salon.',5,500,15,28),
('Bébé boomer','Ongles & cils · Supplément uniquement, à demander au salon.',5,500,15,29),
('Rehaussement de cils','Ongles & cils · Tarif de la grille.',35,4000,60,30),
('Couleur – rehaussement de cils','Ongles & cils · Supplément uniquement, à demander au salon.',5,500,15,31),
('Brow lift','Ongles & cils · Tarif de la grille.',35,4000,60,32),
('Brow lift avec couleur','Ongles & cils · Supplément uniquement, à demander au salon.',5,500,15,33),
('Cils – effet naturel','Ongles & cils · Tarif de la grille.',50,5500,90,34),
('Cils – effet mix','Ongles & cils · Tarif de la grille.',60,6500,120,35),
('Cils – volume russe','Ongles & cils · Tarif de la grille.',70,8000,150,36),
('Dépose (cils)','Ongles & cils · Tarif de la grille.',10,1200,30,37)
)
insert into public.services(location_id,name,description,price,duration_minutes,sort_order,active)
select l.id,c.name,c.description,case when l.slug='oran' then c.dzd else c.eur end,c.minutes,c.ordre,true
from catalogue c cross join public.locations l
where l.slug in ('oran','marseille') and not exists (select 1 from public.services s where s.location_id=l.id and lower(trim(s.name))=lower(trim(c.name)));
update public.trainings set place_label='Oran, Algérie – exclusivement' where place_label is distinct from 'Oran, Algérie – exclusivement';
commit;
