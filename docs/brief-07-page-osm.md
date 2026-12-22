# Étape 7 : page « OpenStreetMap » (mes contributions, tous comptes réunis)

Respecte `.github/copilot-instructions.md`. Ne touche à aucun autre contenu du site.

## But

Une page `/osm` inspirée de « How Did You Contribute to OpenStreetMap? » (HDYC), mais **plus simple** : elle s'adresse à des recruteurs et des géomaticiens, pas à des passionnés d'OSM. Elle additionne mes 3 comptes comme un seul, et permet de voir le détail de chacun.

Les données sont **figées** : un script les récupère une fois et écrit un fichier JSON que le site lit. Aucun appel à l'API OSM depuis le navigateur.

## Mes comptes

| Pseudo OSM          | Contexte                                    |
| ------------------- | ------------------------------------------- |
| `Paul Glllrt`       | Perso                                       |
| `Paul_geovelo`      | Stage Geovelo (2024), compte figé           |
| `paul_sncf_connect` | SNCF Connect & Tech (2025-2026), compte figé |

Vérifie d'abord l'orthographe exacte de chaque pseudo sur `https://www.openstreetmap.org/user/<pseudo>`. Si un pseudo ne répond pas, arrête-toi et demande-moi.

## 1. Script de récupération : `scripts/osm-contributions.py`

- Python 3, **bibliothèque standard uniquement** (`urllib`, `json`, `time`). Pas de nouvelle dépendance.
- API : `https://api.openstreetmap.org/api/0.6/changesets.json?display_name=<pseudo>&closed=true&limit=100`. Pagine vers le passé avec le paramètre `time=2000-01-01T00:00:00Z,<created_at du plus ancien reçu>` jusqu'à ne plus rien recevoir.
- Politesse : en-tête `User-Agent: portfolio-osm-stats/1.0`, 1 seconde de pause entre deux requêtes.
- Pour chaque changeset, garde seulement : `id`, `created_at` (date AAAA-MM-JJ), `changes_count`, le centre de la bbox (`lat`, `lon`, arrondis à 3 décimales), la taille de la bbox (en degrés), l'éditeur (`tags.created_by`, réduit à son nom : JOSM, iD, StreetComplete…).
- Écrit `src/content/osm.json` :
  - `genere` : date de génération
  - `comptes` : pour chaque compte, `pseudo`, `contexte`, `profil` (URL), `premier`, `dernier`, `changesets`, `modifications`, `editeurs` (nom → nombre de changesets)
  - `jours` : `{ "AAAA-MM-JJ": { "<pseudo>": modifications } }`
  - `points` : liste compacte `[lat, lon, modifications, indexCompte]`, **sans** les changesets dont la bbox dépasse 1 degré (imports à l'échelle de la France), qui faussent la carte. Ils restent comptés dans les totaux.
- Lancement : `python3 scripts/osm-contributions.py`. Ajoute la commande dans le README.

## 2. La page `/osm` : `src/pages/Osm.tsx` (+ `Osm.css`)

De haut en bas, quatre blocs, dans le style du site (filets fins, tableaux, pas de cartes à ombre) :

1. **Les totaux, tous comptes réunis** : une ligne de chiffres en tableau (changesets, modifications, jours de contribution, première et dernière contribution). Sous la ligne : « Données OpenStreetMap figées au <date de génération> ».
2. **Le calendrier des contributions**, façon GitHub ou HDYC : une case par jour, une ligne par année (de la plus récente à la plus ancienne), 5 niveaux d'intensité selon le nombre de modifications, couleur `--c-savoirs`. Infobulle et `aria-label` sur chaque case : « 12 mars 2024 · 85 modifications ». Une petite légende « moins … plus ».
3. **La carte de chaleur**, interactive : MapLibre via `src/map/useMap.ts`, fond clair du site, couche `heatmap` sur `points` (poids = modifications, sur une échelle logarithmique), qui laisse place à des points vers le zoom 11. Vue initiale cadrée sur l'ensemble des points. Pas d'animation de caméra si `prefers-reduced-motion`.
4. **Le tableau par compte** : pseudo (lien vers le profil OSM), contexte, période, changesets, modifications, éditeur principal. Une ligne « Tous les comptes » en tête. **Cliquer sur une ligne filtre le calendrier et la carte** sur ce compte (vrai `<button>`, état `aria-pressed`). La ligne « Tous les comptes » remet tout.

À ne pas faire : classements, détail des tags, commentaires de changesets, graphiques supplémentaires. Rester sobre.

Textes de la page (titre, intro) dans `src/content/site.json`, sous `intros.osm` : mets un texte marqué « EXEMPLE », je l'écrirai.

## 3. Branchement

- Route `osm` dans `src/App.tsx`.
- Un lien vers la page depuis l'intro de Réalisations (`site.json`, `intros.realisations`) : je reformulerai le texte.
- Pas d'onglet dans le menu du haut.

## 4. Vérifications

- Un test Vitest qui rend la page avec un petit `osm.json` de test : totaux corrects, et le clic sur un compte filtre bien le calendrier.
- `npm run build` et `npm test` passent.
- Vérifie le rendu à 360 px : le calendrier défile horizontalement **dans son propre cadre**, jamais la page entière.
