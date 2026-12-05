# V7 — Catalogues Prestations & Formations

La page d’administration de référence indiquée par l’utilisateur n’expose pas son interface de façon lisible sans accès. Cette V7 propose donc une interprétation originale de type catalogue de gestion, sans prétendre reproduire le site tiers.

## Nouveautés
- Prestations : cartes avec prix dans la devise du salon, durée, description, filtre par salon, recherche, filtre visible/masqué, publication rapide, édition et suppression.
- Formations : cartes avec couverture issue des galeries Supabase existantes, recherche, catégorie, publication rapide, aperçu public, modification et suppression.
- Formulaires de création et modification toujours sur pages séparées.
- Responsive mobile avec une seule colonne, commandes tactiles et contraste noir/ivoire/doré.
- Les fonctionnalités Supabase, autorisations, stockage, réservations et notifications de la V6 sont conservées. Aucune nouvelle migration SQL nécessaire.

## Déploiement
Copier tout le dossier sur GitHub Pages et préserver **js/config.js** en gardant uniquement la clé publique Supabase. Vérifier les pages `/admin/prestations.html` et `/admin/formations.html` avec un compte administrateur autorisé. Tester le masquage/publication et la modification sur Supabase.

## Attention
La suppression définitive peut échouer lorsqu’il existe des dépendances (réservations ou photos). Dans ce cas, utiliser « Masquer ». Aucune donnée n’est supprimée lors du déploiement des fichiers. Les tests de bout en bout nécessitent votre propre projet Supabase.
