# V9 — Bauté les trois nnn

## Changements

- Nom public harmonisé : **Bauté les trois nnn** (orthographe demandée).
- Aucune photo de prestation dans le formulaire, le catalogue admin ou les cartes de réservation.
- Les photos de **formations**, de **l’accueil** et des **réalisations d’Oran et Marseille** restent gérables et prévisualisables.
- Contacts admin : Facebook, Instagram, TikTok, YouTube, Snapchat, Pinterest, LinkedIn, autre lien.
- La page Contact affiche uniquement les liens renseignés et valides (HTTP/HTTPS), avec ouverture dans un nouvel onglet.

## Mise à jour depuis la V8

1. Sauvegardez vos fichiers et votre base Supabase.
2. Exécutez `supabase/MIGRATION_V9_RESEAUX.sql` dans le SQL Editor Supabase.
3. Déployez les fichiers V9 sur GitHub Pages et conservez votre `js/config.js` configuré.
4. Connectez-vous à `/admin/contacts.html`, entrez les liens complets `https://...` et enregistrez.
5. Vérifiez la page `contact.html` en navigation privée ainsi que les prestations des deux salons.

Les anciennes images de prestations **ne sont pas effacées de la base ni du stockage** pour éviter la perte de données ; elles sont simplement cachées. Pour les supprimer définitivement, prévoir une opération séparée après sauvegarde. Les tableaux de bord et formulaires nécessitent la configuration Supabase et les permissions RLS existantes.
