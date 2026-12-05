# Notifications professionnelles (sans abonnement au départ)

## Fonctionnement prévu

**Le système d'envoi est fourni mais il n'est pas activé avant configuration.** GitHub Pages ne peut pas envoyer directement d'e-mails secrets. La fonction serveur Supabase `supabase/functions/booking-notifications/index.ts` est déclenchée par un **Database Webhook** sur `public.bookings` : `INSERT` (nouvelle réservation) et `UPDATE` (confirmation/annulation). La fonction envoie :

- au **salon concerné**, une alerte lors d'une nouvelle réservation (et des changements de statut) ;
- au **client disposant d'un e-mail**, un accusé de réception « en attente », puis un e-mail lors de la confirmation ou de l'annulation.

Sans e-mail client valide, l'accusé de réception reste affiché sur le site, mais aucun e-mail ne peut être envoyé. Le formulaire invite à saisir l'adresse, sans la rendre obligatoire.

## Service recommandé : Resend

Un plan gratuit est annoncé à **100 e-mails par jour**, avec un plafond mensuel (vérifier le tarif actuel : https://resend.com/pricing). Il faut disposer d'un **domaine vérifié** pour envoyer des e-mails aux clients. Une adresse d'expédition professionnelle type `reservations@votre-domaine.fr` est recommandée. Les éventuels frais de domaine ne sont pas inclus. En pratique les conditions d'utilisation, les limites ou les validations peuvent changer. Pas de garantie de gratuité à long terme.

## Déploiement (à faire une fois)

1. Créez et validez un compte sur https://resend.com, vérifiez un domaine et obtenez une clé API.
2. Dans Supabase → **Edge Functions**, déployez le dossier `supabase/functions/booking-notifications`. Avec le CLI installé : `supabase functions deploy booking-notifications --no-verify-jwt` (voir remarque de sécurité ci-dessous). Ne mettez **jamais** les clés Resend dans le dépôt GitHub.
3. Dans les secrets de la fonction (Supabase Dashboard → Edge Functions → Secrets), renseignez :
   - `RESEND_API_KEY` : clé secrète du fournisseur ;
   - `NOTIFY_FROM` : `Bauté les trois nnn <reservations@votre-domaine.fr>` ;
   - `BOOKING_WEBHOOK_SECRET` : une chaîne aléatoire **longue**, de 32 caractères minimum ;
   - `SALON_EMAIL_ORAN` : e-mail du salon Oran ;
   - `SALON_EMAIL_MARSEILLE` : e-mail du salon Marseille.
   - Supabase fournit normalement `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` aux fonctions ; vérifiez leur disponibilité dans votre environnement. Ne les publiez jamais.
4. Dans Supabase → **Database → Webhooks**, créez un webhook `booking-notifications`, table `public.bookings`, événements `INSERT` et `UPDATE` ; sélectionnez la fonction `booking-notifications` et définissez **le header** `x-booking-webhook-secret` exactement égal à `BOOKING_WEBHOOK_SECRET`.
5. Tester une réservation avec votre propre e-mail, puis une confirmation et une annulation dans `/admin/reservations.html`. Contrôlez les logs Edge Functions / les logs Resend. **Ne faites pas de vrai test sur un client sans consentement.**

### Sécurité

La fonction est déployée avec vérification JWT désactivée **uniquement** pour recevoir les webhooks HTTP de la base. Elle refuse toutes les requêtes sans le secret de webhook (`401`). Utilisez un secret privé long ; ne le placez jamais dans `js/config.js`, HTML ou GitHub. Si votre configuration Supabase propose une authentification webhook native, privilégiez-la. Les politiques RLS V4 restent nécessaires.

### Fiabilité et limites

Les webhooks peuvent être retardés ou déclenchés plusieurs fois en cas de réessai, et l'envoi peut échouer (quota, mauvais domaine, adresse invalide). **Cette V6 ne contient pas encore de file d'attente et déduplication persistante** : pour un service avec garantie de livraison, ajouter une table de notifications avec identifiants uniques, journal d'envoi et mécanisme de reprise. Le statut de réservation reste enregistré même si un e-mail échoue. Cette version ne propose **ni SMS ni WhatsApp automatique gratuit** ; les API WhatsApp/SMS officielles peuvent entraîner des coûts et des validations.

Le site affiche uniquement « demande enregistrée » tant qu'une confirmation n'est pas effectuée par l'équipe. Ne présentez jamais une demande comme confirmée automatiquement.

**Protection des données :** compléter les informations légales/confidentialité (finalités, conservation, droits, prestataire d'envoi), n'envoyer les e-mails qu'aux personnes ayant déposé une demande ; vérifier les obligations RGPD et les règles locales applicables aux deux salons.
