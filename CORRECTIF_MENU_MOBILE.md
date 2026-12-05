# V6.1 — Correctif menu mobile public

## Installation rapide
Remplacer dans votre dépôt GitHub :
- `js/mobile-menu.js` (nouveau) ;
- `js/common.js` ;
- `js/motion-v5.js` ;
- `assets/theme-v6.css` ;
- les 7 pages HTML publiques modifiées.

Vous pouvez aussi remplacer intégralement le site par le contenu de ce ZIP, **mais conservez les clés publiques Supabase de votre fichier `js/config.js`**.

La navigation est désormais gérée indépendamment de Supabase ; menu ouvrable/fermable au toucher, fermeture en cliquant sur un lien, hors du menu, ou avec Échap. Aucune migration SQL nécessaire.

Après publication GitHub Pages, actualiser la page sans cache ou en navigation privée.
