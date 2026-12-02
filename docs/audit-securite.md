# Audit avant publication : sécurité, qualité, données personnelles

Branche `lancement`. Contenu éditorial inchangé.

**Rejouer les vérifications automatiques** : `npm run audit:publication` (téléphones, chemins locaux, hôtes internes, secrets, e-mails, `.env` suivi, historique git, métadonnées de `public/` avec `exiftool`, contenu actif du PDF). Il sort en erreur si quelque chose est trouvé. Prérequis : `brew install exiftool poppler`.

État au moment de l'audit : le script ne signale plus que l'historique git (section « À décider »). `npm run check` est vert.

## 1. Données personnelles

| Sujet                                                           | Résultat                                                                                                                                                                                                                                       |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Téléphone, adresse, naissance, sécu, identifiants, jetons, clés | Aucun dans les fichiers suivis ni dans les diffs de l'historique (hors le PDF brut, voir plus bas)                                                                                                                                             |
| E-mails                                                         | Seul `paul.goullencourt@yahoo.fr` (`site.json`) est présent dans les fichiers                                                                                                                                                                  |
| Chemins locaux                                                  | Un chemin d'auteur tiers (`/home/felix/…`) dans `motis-routing.svg` : **corrigé**                                                                                                                                                              |
| URLs internes SNCF / GitLab                                     | Aucune dans les fichiers. Présentes hors fichiers : remote `origin` (`gitlab.socrate.vsct.fr`) et adresses des auteurs de commits (voir « À décider »)                                                                                         |
| Métadonnées des images                                          | Pas d'EXIF ni de GPS. **24 WebP** portaient un manifeste C2PA / JUMBF (provenance de génération) : **retiré**. Le MP4 (encodeur Lavf) et le PDF ont aussi été nettoyés                                                                         |
| `public/cv.pdf`                                                 | Image seule (aucun texte caché), 0 annotation, 0 lien, 0 JavaScript. Titre `cv-sans-tel` et dates remplacés par un titre propre ; XMP absent ; **linéarisé avec qpdf** (supprime les anciennes versions). Aucun téléphone visible sur le rendu |
| Noms de fichiers publics                                        | Aucun nom de client ou de collègue                                                                                                                                                                                                             |
| Noms de collègues / clients dans les textes                     | Aucun repéré par recherche ; à relire une dernière fois                                                                                                                                                                                        |
| Visages                                                         | Voir la liste ci-dessous                                                                                                                                                                                                                       |

**Images à vérifier à l'œil (visages, badges)**

- `public/realisations/vivatech-stand.webp` : les deux tiers sont pixelisés. À contrôler : un bout de cheveux roux non flouté au bord gauche, et le badge de la personne de droite (nom flou mais en petits caractères).
- `public/realisations/` en général : les autres captures sont des écrans de cartes ; aucune autre photo de personne repérée sur l'échantillon vu (`fonds-de-carte-tgv-inoui-1`, `indoor-montparnasse`).
- `public/cv-apercu.webp`, `og-image.jpg` : montrent Paul uniquement (volontaire).
- `public/cartes/` : cartes, pas de visages attendus.

**Hôtes extérieurs**

| Domaine                                                                                                     | Usage                                              | Quand                                        |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | -------------------------------------------- |
| `tiles.openfreemap.org`                                                                                     | style, tuiles, glyphes, sprites du fond de carte   | toujours (page avec carte)                   |
| `api.protomaps.com`, `protomaps.github.io`                                                                  | tuiles et ressources Protomaps                     | seulement si `VITE_PROTOMAPS_KEY` est défini |
| origine de `VITE_PMTILES_URL`                                                                               | fichier PMTiles auto-hébergé                       | seulement si défini                          |
| `www.linkedin.com`, `github.com`, `peertube.openstreetmap.fr`, `mastergeonum.org`, `2026.stateofthemap.org` | liens `<a>` sortants uniquement (aucun chargement) | clic de l'utilisateur                        |

**Corrigé** : les polices n'étaient pas auto-hébergées (`fonts.googleapis.com` / `fonts.gstatic.com`, qui voient l'adresse IP des visiteurs). Elles sont maintenant servies par le site (sous-ensemble latin, WOFF2, licence OFL) : [`src/styles/fonts/`](../src/styles/fonts/). Aucun traceur, aucune analytique, aucun cookie, aucun `localStorage`. Les cartes du fond ne sont chargées que sur les pages qui en ont une (aujourd'hui aucune fiche n'a de coordonnées : la carte est dormante).

## 2. Sécurité du front

- Aucun `dangerouslySetInnerHTML`, `eval`, `new Function`, `innerHTML`. React échappe tout le texte des JSON.
- `RichText` : **corrigé**. Il acceptait n'importe quelle cible de lien (`javascript:`, `data:`, `//hôte`). Seuls `/chemin` (lien interne) et `https://` sont rendus, avec `rel="noopener noreferrer"` ; le reste devient du texte brut. Tests ajoutés.
- Tous les `target="_blank"` portent `rel="noopener noreferrer"`.
- **CSP** par `<meta http-equiv>` dans `index.html` : `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `img-src 'self' data: blob:`, `font-src 'self'`, `media-src 'self'`, `connect-src 'self' https://tiles.openfreemap.org` (+ hôtes Protomaps / PMTiles ajoutés au build selon les variables), `worker-src blob:` (MapLibre), `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`. Pas de `'unsafe-inline'` en production (inutile : les styles React passent par le CSSOM). `frame-ancestors` est ignoré en balise `<meta>` : impossible de se protéger du clickjacking sur GitHub Pages sans en-têtes (risque faible : site sans formulaire ni session). Testé : aperçu de production et serveur de développement (qui ajoute `'unsafe-inline'` et `ws://localhost`), pages Parcours, Cartes, Contact, et une fiche avec carte MapLibre : zéro erreur ni violation CSP.
- `<meta name="referrer" content="strict-origin-when-cross-origin">` ajouté.
- Bouton « Copier » : `navigator.clipboard` seul, repli par sélection du texte (pas de `execCommand`).
- `build.sourcemap: false` explicite ; aucun `.map` dans `dist/`.
- Variables `import.meta.env` embarquées : `VITE_PMTILES_URL` et `VITE_PROTOMAPS_KEY` (lues dans `basemap.ts`, publiques par nature une fois en production), plus `BASE_URL` (chemin). `SITE_URL` et `BASE_PATH` ne servent qu'au build. Aucune n'est définie par défaut : `dist/` n'en contient aucune valeur. Si `VITE_PROTOMAPS_KEY` est un jour utilisée, restreindre la clé au domaine du site chez Protomaps.

## 3. Chaîne de build et dépendances

- `npm audit` / `npm audit --omit=dev` : **non exécutables ici** (le registre configuré est un miroir sans l'API d'audit et `registry.npmjs.org` est injoignable). À lancer sur une machine connectée ; Dependabot (ajouté) et GitHub signaleront aussi les alertes.
- `depcheck` : `@testing-library/user-event` et `@types/geojson` inutilisés : **retirés**. Rien d'autre.
- Paquets douteux : aucun nom proche d'un paquet connu repéré ; un seul script d'installation (`fsevents`, optionnel, macOS, dépendance de Vite). Dépendances directes : React, react-router, MapLibre, pmtiles, @protomaps/basemaps.
- Licences (`license-checker --summary`) : MIT 198, ISC 20, Apache-2.0 18, BSD 20, BlueOak 3, MPL-2.0 2 (`lightningcss`, outil de build, non embarqué), CC-BY-4.0 1 (`caniuse-lite`, données de build, non embarquées), `UNLICENSED` = le projet lui-même. Rien d'incompatible avec un dépôt public.
- `package-lock.json` : présent. **Corrigé** : 289 URLs `resolved` pointaient vers `registry.npmmirror.com` (miroir de ta machine) ; elles pointent maintenant vers `registry.npmjs.org` (mêmes tarballs, mêmes empreintes `integrity`). À vérifier avec `npm ci` sur une machine qui atteint npmjs. `engines` ajouté : Node ≥ 22.12, npm ≥ 10.
- `deploy.yml` : permissions au niveau du workflow limitées à `contents: read`, `pages: write`, `id-token: write` ; **actions épinglées par SHA** (commentaire avec la version) ; `persist-credentials: false` ; `timeout-minutes` ; `concurrency: pages` déjà présent ; jobs limités à `refs/heads/main` (`workflow_dispatch` conservé mais bloqué hors `main`). Aucun secret : seules des variables `vars.*` publiques sont lues et jamais affichées.
- `.github/dependabot.yml` ajouté (npm et github-actions, hebdomadaire).
- `.gitignore` complété : `.env*` (sauf l'exemple), `.DS_Store`, `CV/`, `real/`, `.backup/`, `30DMC_2026_archive/`, `dist/`, `node_modules/`, éditeurs, archives et données (`*.zip`, `*.gpkg`, `*.pmtiles`, `*.sqlite`…).

## 4. Qualité du dépôt

- README : projet, stack, installation, commandes, structure, contenu, déploiement, sécurité, licences et crédits.
- TypeScript strict, aucun `any`, `@ts-ignore` ni `eslint-disable`, aucun `console.log` dans `src/` (les `console.log` de `scripts/bundle-size.mjs` et du plugin de build sont de la sortie d'outil), aucun TODO/FIXME. Prettier : propre.
- Tests : 95 réussis (+ 4 ignorés et 1 « todo » volontaires pour les textes à compléter). **Ajoutés** : redirections `/realisations`, `/realisations/:slug`, `/savoirs`, `/cv`, page 404 (`App.test.tsx`), `RichText` (liens sûrs).
- **Zones sans test** : `Parcours` (page d'accueil et `NetworkPlan`), `Realisations` / `Realisation` (fiche, rubrique masquée), `ProjetMap` / `useMap` / `basemap.ts` (bascule OpenFreeMap), `Layout`, `Gallery`, `BandeCartes`, `CartesGrille`, `FilterButtons`, `PageTitle`.
- Accessibilité : aucune modification de structure ni de style ; seules les polices changent d'origine. Pas de régression attendue ; à confirmer par le passage Lighthouse habituel.
- Poids de `dist/` : 12,8 Mo en 116 fichiers. Les 10 plus gros :

| Fichier                                          | Taille  |
| ------------------------------------------------ | ------- |
| `cartes/2026/j13.mp4`                            | 1,32 Mo |
| `assets/ProjetMap-*.js` (MapLibre, à la demande) | 1,09 Mo |
| `cv.pdf`                                         | 0,66 Mo |
| `cartes/2026/j14.webp`                           | 0,44 Mo |
| `realisations/accessibilite-daltonisme.webp`     | 0,29 Mo |
| `assets/index-*.js` (bundle principal)           | 0,27 Mo |
| `cartes/2026/j27.webp`                           | 0,23 Mo |
| `realisations/indoor-montparnasse.webp`          | 0,21 Mo |
| `cartes/2026/j29.webp`                           | 0,21 Mo |
| `cartes/2026/j17.webp`                           | 0,18 Mo |

Remarque : `j13.mp4` était déjà modifié dans l'arbre de travail (plus léger que la version suivie) quand l'audit a commencé ; il est inclus dans le commit de nettoyage des métadonnées.

## 5. À décider par Paul

1. **Historique git (bloquant avant publication).** Le dépôt contient 47 commits ; l'historique garde :
   - `cv-paul-goullencourt.pdf` (CV brut **avec téléphone**) et `J6_tour2026_carte_v10_apercu.png`, retirés de l'arbre mais récupérables ;
   - les adresses `…@connect-tech.sncf` des auteurs ;
   - des messages peu lisibles (« Agent host session … baseline checkpoint ») ;
   - le chemin `/home/felix/…` du SVG MOTIS dans un ancien commit.

   Deux options : **(a)** publier depuis un dépôt neuf (un seul commit initial, ou `git checkout --orphan` puis commit) : le plus simple et le plus sûr ; **(b)** réécrire avec `git filter-repo` (`--invert-paths` pour les deux fichiers, `--mailmap` pour l'auteur, `--message-callback` pour les messages), puis pousser vers le nouveau dépôt. Opération destructive, non faite. Retirer ensuite le remote interne : `git remote remove origin`.

2. **Licence.** Proposition : code sous **MIT** (`LICENSE`), contenus (textes, images, cartes, CV) en « tous droits réservés » avec une section dédiée du README. Variante : contenus sous CC BY-NC-ND 4.0 si tu acceptes les partages non commerciaux. Rien n'est imposé : sans fichier `LICENSE`, tout reste « tous droits réservés ».
3. **Domaines externes.** Garder `tiles.openfreemap.org` (service public, sans clé) ou auto-héberger un `.pmtiles` pour ne plus contacter aucun tiers (`VITE_PMTILES_URL`, cf. proposition n° 6).
4. **Logos de marques.** `logos/sncf-connect-*.png`, `geovelo.svg`, `geonum.png`, `nantes-universite-*.png` sont des marques de tiers : d'accord pour les publier dans un dépôt public ? Les « fournis avec le projet » de `CREDITS.md` n'ont pas de source documentée.
5. **Photo de stand** (`vivatech-stand.webp`) : compléter la pixelisation (cheveux roux, badge de droite) ou accord écrit des personnes.
6. **Placeholders** dans le contenu publié : `adresse: "À COMPLÉTER"` (`parcours.json`) et `[À compléter]` dans les légendes de `realisations.json` (rubrique masquée, mais lisible dans le dépôt). Contenu éditorial : non modifié.
7. **CV en image.** `cv.pdf` n'a aucune couche texte : non sélectionnable, illisible pour les lecteurs d'écran et les outils de recrutement. Une version texte (proposition n° 3) serait préférable.
8. **`frame-ancestors`** : non applicable sans en-têtes HTTP ; acceptable pour ce site. Un domaine personnalisé derrière Cloudflare permettrait de l'ajouter.
9. **`npm audit`** à lancer une fois sur une machine reliée à npmjs.
