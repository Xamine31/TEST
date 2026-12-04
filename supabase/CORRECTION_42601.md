# Correction PostgreSQL 42601

Le nom de variable `localtime` (mot-clé PostgreSQL) a été remplacé par `booking_local_time` dans `schema.sql`. La migration V2 vers V3 n’utilise pas ce nom et n’a pas besoin de cette correction.

1. Si les tables `locations`, `services`, `bookings` sont **absentes**, exécuter `schema.sql` corrigé.
2. Si ces tables sont **présentes** mais que l’exécution s’est arrêtée à `create_booking`, exécuter `REPRISE_APRES_ERREUR_42601.sql` (ne pas relancer tout le schéma).
3. Si vous migrez une V2, utiliser uniquement `MIGRATION_v2_vers_v3.sql`.

Sauvegardez la base si elle contient des données importantes.
