# V10 — Contacts par salon et affichage des formations

## Installation depuis la V9

1. Sauvegarder la V9 et la base Supabase.
2. Dans Supabase > SQL Editor, exécuter **supabase/MIGRATION_V10_CONTACTS_FORMATIONS.sql** une seule fois (le script est également réexécutable pour ses objets).
3. Remplacer les fichiers GitHub par la V10, en conservant `js/config.js` et ses **clés publiques uniquement**.
4. Dans Admin > Contacts, définir l'adresse, le téléphone, le WhatsApp, le lien Google Maps et les réseaux **séparément pour Oran et Marseille** ; enregistrer chaque formulaire.
5. Ouvrir la page publique Contact : cliquer sur l'adresse (Google Maps), le téléphone (appels) et les icônes/liens des réseaux configurés.
6. Dans Admin > Formations : vérifier que chaque formation est **Publiée**. La page publique charge désormais les formations indépendamment des autres tables et affiche un message de diagnostic si la lecture échoue.

## Si les formations restent absentes

- Vérifier les résultats `title, active, category` affichés à la fin de la migration.
- Si aucune ligne n'est retournée, créer une formation depuis l'administration.
- Si `active=false`, cliquer « Publier » dans Admin > Formations.
- Si une erreur de lecture apparaît, contrôler `js/config.js`, l'URL de Supabase et les règles RLS.
- Les éventuels problèmes sur les galeries n'empêchent plus le catalogue de s'afficher.

Les liens sociaux sont optionnels et validés comme adresses HTTPS/HTTP avant affichage. Un lien Maps absent est généré à partir de l'adresse complète ; aucune géolocalisation précise n'est inventée.
