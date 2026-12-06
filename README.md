# Boundless Black 2 — Pokédex

Pokédex web installable, inspiré de ProDex, pour suivre les 1 025 espèces du projet.

## Fonctionnalités

- Recherche, filtres par génération et statut, progression locale et export/import JSON.
- Trois statuts : Non rencontré, Vu et Capturé.
- Fiche détaillée par espèce : types, statistiques de base, talents, chaîne d’évolution et description.
- Rencontres sauvages documentées par lieu, méthode, niveau, phase du jeu, saison et pourcentage lorsqu’il est publié.
- PWA installable; la table locale des rencontres est mise en cache.

## Sources et limites des données

- **Localisations et rencontres** : tables de la documentation officielle du créateur, [Boundless Black 2 — Documentation](https://magickappy.github.io/boundless-black-2/docs/). Les lignes de `data/encounters.json` ont été relevées depuis ces tables le 6 décembre 2026. La source donne 3 448 entrées de rencontres pour 700 espèces; les lieux et taux affichés sont dérivés de ces tables.
- **Taux non publiés** : certains tableaux, notamment les Trous Cachés, listent les espèces et niveaux sans pourcentage. Le Pokédex affiche alors « Pourcentage non indiqué » plutôt que d’inventer une probabilité.
- **Espèce sans entrée sauvage** : la fiche indique qu’aucune rencontre sauvage n’apparaît dans les tables consultées. Cela ne prouve pas l’absence d’une rencontre fixe, d’un échange ou d’une autre méthode dans le jeu.
- **Fiches générales** : noms français, types, statistiques, talents, descriptions et évolutions sont chargés depuis [PokéAPI](https://pokeapi.co/). Ils décrivent les données générales de l’espèce. Pour les formes régionales ou spéciales, la fiche utilise les caractéristiques de la forme standard; le nom du Pokémon rencontré dans le jeu est conservé dans la table.
- Le site liste les 1 025 espèces nationales et ne détaille pas séparément toutes les formes régionales, Méga ou formes propres au hack.

Les tables sont liées à la version de documentation disponible au moment de leur collecte; vérifier la source officielle si le jeu ou ses tables ont été mis à jour depuis.

## Lancer en local

Le site utilise `fetch`; il doit être servi en HTTP(S), et non ouvert directement avec `file://`.

```sh
python3 -m http.server 8000
```

Ouvrir ensuite `http://localhost:8000`.

## Publier sur le dépôt GitHub existant

Le site reste un projet statique : déposer les fichiers du projet à la racine du dépôt (`index.html`, `app.js`, `style.css`, `sw.js`, `manifest.webmanifest`, `README.md` et le dossier `data/`), puis valider les changements. Si tu as un clone Git local, depuis ce dossier :

```sh
git add index.html app.js style.css sw.js README.md data/encounters.json
git commit -m "Add species details and encounter locations"
git push origin main
```

Avec l’interface GitHub : ouvrir le dépôt, choisir **Add file → Upload files**, déposer les fichiers ci-dessus en conservant le dossier `data`, puis valider avec **Commit changes**. GitHub Pages redéploiera le site après le commit. Le changement de cache du service worker forcera le chargement de cette nouvelle version.

## Synchronisation

Supabase n’est pas configuré. La progression reste sur l’appareil; les boutons Exporter et Importer permettent de la déplacer.
