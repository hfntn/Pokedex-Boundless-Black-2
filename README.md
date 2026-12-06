# Boundless Black 2 — Pokédex (première version)

## Contenu
- Interface mobile inspirée des Pokédex classiques / ProDex.
- Recherche des 1 025 espèces, noms français, types et illustrations.
- Trois états : Non rencontré / Vu / Capturé.
- Filtres par génération et statut.
- Progression locale + export/import JSON.
- PWA installable depuis Safari.

## Important : données
Cette première version utilise PokéAPI pour les 1 025 espèces nationales (noms français, types et illustrations). Ces données ne sont PAS vérifiées comme identiques aux données modifiées de Boundless Black 2. Les formes alternatives/Méga et les données propres au hack ne sont pas encore intégrées. Il faudra importer/structurer les données du guide officiel du hack pour obtenir un tracker parfaitement fidèle.

## Lancer en local
Le site utilise `fetch`, donc il doit être servi en HTTP(S), pas ouvert en `file://`.
Dans le dossier :
`python3 -m http.server 8000`
Puis ouvrir `http://localhost:8000`.

## Hébergement gratuit
Publier les fichiers sur un dépôt GitHub puis activer GitHub Pages (Settings > Pages > Deploy from branch > main / root).

## Synchronisation cloud
La synchronisation cloud n'est PAS encore activée. Il faut un backend et des identifiants privés. Proposition : Supabase (offre gratuite).
Étapes à faire avant activation :
1. Créer un projet Supabase.
2. Créer une table `dex_progress` :
   - `user_id uuid references auth.users not null`
   - `pokemon_id integer not null`
   - `status text not null check (status in ('seen','caught'))`
   - primary key (`user_id`,`pokemon_id`)
3. Activer Auth (email / magic link).
4. Configurer les politiques RLS pour que chaque utilisateur ne lise/modifie que ses lignes.
5. Ajouter l'URL Supabase et la clé anon dans le projet.
Ne jamais mettre la clé `service_role` dans le site public.
La synchronisation multi-appareils nécessite cette configuration. Le bouton cloud est volontairement informatif dans cette première version.

## Sources
- PokéAPI : https://pokeapi.co/
- Documentation du hack : https://magickappy.github.io/boundless-black-2/docs/
- Projet français communautaire : https://github.com/B4Yaa/boundless-black-2-fr
