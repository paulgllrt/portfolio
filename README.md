# Portfolio · Paul Goullencourt

Site statique : React 18, Vite, TypeScript, react-router-dom (HashRouter) et MapLibre GL. Il est déployé sur GitHub Pages.

## Lancer en local

Prérequis : Node.js 22.12 ou plus récent (24 LTS conseillé).

```sh
npm install
cp .env.example .env   # facultatif : sources du fond de carte
npm run dev            # http://localhost:5173/portfolio/
```

| Commande                    | Rôle                                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`               | serveur de développement                                                                                                |
| `npm run build`             | vérification TypeScript, build dans `dist/`, puis taille du bundle principal                                            |
| `npm test`                  | tests Vitest (contenu et composants)                                                                                    |
| `npm run check`             | lint + TypeScript + tests + build (lancé en CI avant chaque déploiement)                                                |
| `npm run preview`           | sert le build de `dist/`                                                                                                |
| `npm run lint`              | ESLint                                                                                                                  |
| `npm run audit:publication` | recherche de téléphones, secrets, chemins locaux et métadonnées (voir [docs/audit-securite.md](docs/audit-securite.md)) |
| `npm run format`            | Prettier (écriture) ; `format:check` pour vérifier                                                                      |

Contributions OpenStreetMap (page `/#/osm`) : les données sont figées dans `src/content/osm.json`. Pour les mettre à jour (Python 3, bibliothèque standard, environ une requête par seconde vers l'API OSM) :

```sh
python3 scripts/osm-contributions.py
```

Les comptes, leur contexte et leur couleur (variables `--c-osm-…` de `tokens.css`) sont listés en tête du script.

## Structure

```text
src/content/   contenu éditorial (JSON) et types : seule source des textes
src/components/ composants React, un fichier CSS par composant
src/pages/     pages routées (HashRouter)
src/map/       hook useMap, fond de carte, couches MapLibre
src/styles/    tokens CSS, base, polices auto-hébergées
public/        images, CV, glyphes de carte, logos
scripts/       taille du bundle, audit avant publication, données OSM
```

## Tests

`npm test` lance Vitest (jsdom, MapLibre remplacé par des bouchons : pas de WebGL).

- [`src/content/content.test.ts`](src/content/content.test.ts) vérifie la cohérence du contenu : identifiants uniques, `stationId` / `parcoursId` existants dans `parcours.json`, coordonnées valides (France métropolitaine pour le parcours), fichiers de `public/` présents. Les textes encore marqués « EXEMPLE » ou « [À compléter] » apparaissent en **todo** avec leur nombre par fichier, sans faire échouer la suite.
- Les tests de composants (`*.test.tsx`) couvrent la navigation, le panneau de station, les filtres des réalisations, la copie de l'e-mail, la modale, la redirection des liens `#station=`, les redirections de routes (`/realisations`, `/cv`, `/savoirs`), la page 404 et le rendu sûr des liens (`RichText`).

## Où est le contenu

Tous les textes sont dans [`src/content/`](src/content/). Les types sont dans [`src/content/types.ts`](src/content/types.ts) et TypeScript vérifie la forme des JSON au build.

| Fichier             | Contenu                                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------------------------- |
| `site.json`         | nom, titres, accroche, e-mail, liens GitHub / LinkedIn / OSM                                                    |
| `parcours.json`     | stations du parcours, dans l'ordre de la ligne (lieu, période, coordonnées, zoom…)                              |
| `realisations.json` | projets : fiche `/realisations/:slug`, captures dans `public/realisations/`, `aLaUne` pour le bloc mis en avant |
| `cv.json`           | CV en plan de réseau : lignes (couleur = token CSS) et stations ; `parcoursId` ajoute « Voir sur la carte »     |
| `cartes.json`       | cartes du 30 Day Map Challenge (grille), images dans `public/cartes/`                                           |
| `savoirs.json`      | savoirs par bloc ; `stationId` = étape de `parcours.json` où le savoir a été acquis                             |
| `osm.json`          | contributions OpenStreetMap, **généré** par `scripts/osm-contributions.py` (ne pas modifier à la main)          |

Les valeurs marquées « EXEMPLE » sont à remplacer. Logos : champ optionnel `logo` (chemin sous `public/`, ex. `logos/geovelo.svg`) dans `parcours.json` (structures) et `savoirs.json` (outils sans icône Simple Icons ; sans logo, l'outil va dans la ligne « Aussi : … »). `liens.osm` vide dans `site.json` : le lien est masqué.

Dans les textes longs (sections des réalisations, intros), une ligne vide sépare deux paragraphes et `[libellé](/chemin)` ou `[libellé](https://…)` crée un lien (toute autre cible est ignorée).

Section ouverte sur l'accueil : `/#/?ligne=experience` (`formation`, `competences`, `interets`). `/cv` et `/savoirs` redirigent vers l'accueil. Filtre des réalisations : `/#/realisations?techno=Python` ; cartes : `/#/cartes?annee=2024` ; contributions OSM d'un seul compte : `/#/osm?compte=Paul_geovelo`.

Couleurs et polices : [`src/styles/tokens.css`](src/styles/tokens.css). Règles du projet : [`.github/copilot-instructions.md`](.github/copilot-instructions.md).

## Ajouter une carte du 30 Day Map Challenge

1. Exporter la carte au format **4:5** (par exemple 1200 × 1500 px, PNG, JPEG, WebP ou SVG) et la déposer dans [`public/cartes/`](public/cartes/), par exemple `public/cartes/2025-j07.png`.
2. Ajouter une entrée dans [`src/content/cartes.json`](src/content/cartes.json) :

   ```json
   {
     "id": "2025-j07",
     "titre": "Titre de la carte",
     "jour": 7,
     "theme": "Thème du jour",
     "annee": 2025,
     "lng": -1.5536,
     "lat": 47.2184,
     "lieu": "Nantes, France",
     "image": "cartes/2025-j07.png",
     "texte": "Une ou deux phrases de présentation.",
     "images": ["cartes/2025-j07.png", "cartes/2025-j07-2.png"]
   }
   ```

   - `id` : unique, sert de clé ;
   - `jour` : 1 à 30, affiché « J07 » ;
   - `annee` : l'édition ; une nouvelle année ajoute automatiquement un bouton d'édition ;
   - `lng` / `lat` : l'endroit **représenté** par la carte ;
   - `image` : couverture, chemin relatif à `public/`, sans `/` initial ;
   - `texte` : présentation affichée sous le titre (modale) ;
   - `images` (facultatif) : toutes les images, dans l'ordre ; `images[0]` doit être égale à `image`. Au-delà d'une image, la modale affiche un carrousel (Maj + ← / → pour changer d'image) ;
   - `sources`, `traitement` (facultatifs, texte libre) : affichés sous le texte dans la modale, sous « Données » et « Traitement » ;
   - `vues` (facultatif) : chiffre affiché en grand sous la mention « LinkedIn » (ex. `"plus de 310 000 vues"`) ;
   - `lien` (facultatif) : URL du post LinkedIn, affichée sur sa propre ligne « Voir le post sur LinkedIn » (nouvel onglet). Chaque champ absent n'affiche aucune ligne ;

3. `npm run build` vérifie la forme de l'entrée (types TypeScript). La carte apparaît dans la grille de `/#/cartes` (`?annee=2025`).

## Fond de carte

Variables facultatives (voir [`.env.example`](.env.example)) :

- `VITE_PMTILES_URL` : URL d'un fichier `.pmtiles` auto-hébergé ;
- `VITE_PROTOMAPS_KEY` : clé de l'API Protomaps.

Sans ces variables, le site utilise le style Positron d'OpenFreeMap. Si la source choisie échoue, la carte bascule automatiquement sur OpenFreeMap. Le fond est restylé avec les tokens CSS ([`src/map/basemap.ts`](src/map/basemap.ts)) et suit le mode sombre.

Les labels du site sur la carte (stations) utilisent Archivo SemiBold. Ses glyphes SDF sont servis depuis [`public/fonts/archivo-semibold/`](public/fonts/archivo-semibold/) (plages 0-255, 256-511 et 8192-8447, licence OFL dans `public/fonts/OFL-Archivo.txt`). Ils ont été générés avec [fontnik](https://github.com/mapbox/node-fontnik) à partir de l'instance statique d'Archivo SemiBold. Il faut les régénérer si un toponyme utilise des caractères hors de ces plages.

## Déployer sur GitHub Pages

1. Pousser le dépôt sur GitHub, branche `main`.
2. Dans **Settings → Pages**, choisir **Source : GitHub Actions**.
3. Chaque push sur `main` lance [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) : build puis publication.

Le chemin de base est calculé automatiquement :

- `/<nom-du-depot>/` pour un dépôt de projet ;
- `/` pour un dépôt `<login>.github.io`.

Pour le forcer, définir la variable `BASE_PATH`. Les balises Open Graph (aperçu LinkedIn) utilisent l'URL publique `https://<propriétaire>.github.io/<dépôt>/`, ou `SITE_URL` si elle est définie (domaine personnalisé), et l'image [`public/og-image.jpg`](public/og-image.jpg) (1200 × 630 px, à remplacer si besoin). Les variables `VITE_PMTILES_URL`, `VITE_PROTOMAPS_KEY`, `BASE_PATH` et `SITE_URL` peuvent être définies dans **Settings → Secrets and variables → Actions → Variables**. Elles finissent dans le code client : ce ne sont pas des secrets.

## Sécurité et vie privée

- Aucun traceur, aucune analytique, aucun cookie. Les polices (Archivo, Source Sans 3, IBM Plex Mono) sont auto-hébergées ([`src/styles/fonts/`](src/styles/fonts/)).
- Une politique de sécurité de contenu est définie par balise `<meta>` dans [`index.html`](index.html) (GitHub Pages n'envoie pas d'en-têtes ; `frame-ancestors` n'est pas applicable en balise). Si la source du fond de carte change (`VITE_PMTILES_URL`, `VITE_PROTOMAPS_KEY`), `connect-src` est complété au build par [`vite.config.ts`](vite.config.ts).
- Seul hôte externe appelé par défaut : `tiles.openfreemap.org` (fond de carte).
- Pas de sourcemaps en production. `npm run audit:publication` vérifie l'absence de données personnelles avant publication.

## Licences et crédits

- Aucune licence n'est encore choisie : sans mention explicite, le code et les contenus restent « tous droits réservés » (voir les options dans [`docs/audit-securite.md`](docs/audit-securite.md)).
- Données cartographiques : © [contributeurs OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL). Tuiles : [OpenFreeMap](https://openfreemap.org) et [OpenMapTiles](https://openmaptiles.org), ou [Protomaps](https://protomaps.com). Rendu : [MapLibre GL JS](https://maplibre.org) (BSD-3-Clause).
- Logos des outils : sources et licences dans [`public/logos/outils/CREDITS.md`](public/logos/outils/CREDITS.md). Les logos SNCF Connect, Geovelo et des établissements restent la propriété de leurs titulaires.
- Polices : Archivo, Source Sans 3 et IBM Plex Mono, licence SIL Open Font License 1.1 ([`public/fonts/OFL-Archivo.txt`](public/fonts/OFL-Archivo.txt)).
