# Audit final UX/UI et régressions

Branche `lancement`, état du 2 décembre 2026. Méthode : build de production servi sous `/portfolio/` par `npm run preview`, Chrome piloté par Playwright, `axe-core` sur toutes les routes, relecture visuelle de captures. Aucun texte de `src/content/*.json` n'a été modifié.

Matrice testée : 390, 768, 1024 et 1440 px × thème clair et sombre (`prefers-color-scheme` émulé) × `/`, `/?ligne=experience|formation|competences|interets`, `/cartes`, `/contact`, URL inconnue, `/realisations`. Clavier seul (Tab, Entrée, flèches, Échap) sur l'accueil, la formation, les cartes et le contact.

## Passe de revérification (2 décembre 2026, 17 h 40)

Après les derniers commits (bande de cartes, vidéo J13, logo Centipede, retrait des champs adresse), la matrice complète a été rejouée sur le build servi sous `/portfolio/` : 390, 768, 1024 et 1440 px × clair et sombre × 9 routes (dont les 4 rubriques de l'accueil et `/realisations`).

**Corrigé** (commit « Restaure le logo Centipede supprimé par erreur », `npm run check` vert) : `/?ligne=competences`, toutes largeurs et thèmes. Le commit « Retire les champs adresse à compléter » avait supprimé `public/logos/outils/centipede.webp` et le champ `logo` de « Relevés GNSS / RTK (Centipede) » : la carte perdait son logo et le test `CompetencesGrid` échouait. Fichier et champ restaurés ; aucun texte modifié.

**Résultat de la matrice** : 0 scroll horizontal, 0 violation `axe-core`, 0 erreur ou avertissement console, 0 réponse ≥ 400, 0 requête échouée ; titres propres à chaque route ; `/realisations` redirige vers `/` ; en-tête avec statut court, pied de page réduit à E-mail / GitHub / LinkedIn ; Contact : 1 colonne à 999 px, 2 colonnes à 1000 px, « Copié » affiché, liens `paulgllrt` / `Paul Goullencourt` / `https://www.linkedin.com/in/paul-goullencourt`, CV en `target="_blank" rel="noopener noreferrer"` ; `/cartes` : 0 `canvas`, 30 cartes. Le lien « Revenir au parcours » de la page 404 mesure 24 px mais sa zone cliquable est étendue à 44 px (`.cible-etendue`) : conforme.

**Évolutions depuis le premier passage** : les points 2 (chiffre 1,8 / 1,9) et 6 (code du globe) ci-dessous sont résolus ; la vidéo J13 pèse 1,3 Mo (point 9 résolu) ; `dist/realisations` ne garde plus que 8 fichiers (point 7 résolu pour l'essentiel). Plus grosse image : `j14.webp`, 441 Ko (carte plein format, tolérée).

**Limites** : `og:url` et `og:image` ne sont absolus que si `SITE_URL` est défini (variable de dépôt lue par `deploy.yml`, à vérifier côté GitHub) ; `cv.pdf` n'a pas de couche texte, la recherche de numéro n'a donc porté que sur son aperçu (`cv-apercu.webp`, aucun numéro) et sur `src/`, `public/`, `dist/` ; `npm run audit:publication` ne reste en échec que sur l'historique git (point 1).

## Corrigé (commits séparés, `npm run check` vert)

| Page                    | Largeur / thème                 | Défaut                                                                                                                                                                | Correctif                                                                                                                                                                        |
| ----------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dépôt git               | tous                            | `cv-paul-goullencourt.pdf` (racine, avec un numéro de téléphone) et `J6_tour2026_carte_v10_apercu.png` étaient suivis par git malgré le `.gitignore`                  | `git rm --cached` : les fichiers restent sur le disque. Voir « À décider » pour l'historique                                                                                     |
| `/`                     | 390 px, les deux thèmes         | Lien « Voir les 30 cartes » : cible tactile de 130 × 19 px                                                                                                            | `min-height: 44px` sous 900 px (`BandeCartes.css`)                                                                                                                               |
| Partage (toutes routes) | tous                            | `og-image.png` : 1,4 Mo (PNG 16 bits), au-dessus du plafond de 400 Ko                                                                                                 | `og-image.jpg` 1200 × 630, 157 Ko ; `index.html` et `README.md` mis à jour. Vérifié avec `SITE_URL=https://paulgllrt.github.io/portfolio/` : `og:image` et `og:url` sont absolus |
| `/?ligne=interets`      | 768 et 1440 px, les deux thèmes | « Écologie et mobilités douces » et « Art moderne et contemporain » passaient sur deux lignes, liste étroite (70ch) alors qu'une colonne de dates vide était réservée | Classe `sans-periode` : grille 1fr / 2fr, largeur 60 rem ; une colonne sous 40 rem                                                                                               |

## Checklist de régression : résultat

**Accueil** : accroche sur une ligne à 1440 px, sans mot coupé ; plan de métro sans recouvrement ni troncature à toutes les largeurs (SNCF et Master : 2 lignes de dates, une ligne par date) ; boutons « Voir le détail / Fermer » alignés ; bande de 8 cartes alignée sur le contenu, « Voir les 30 cartes » à droite ; aucun lien ni bouton vers les Réalisations (`/realisations` redirige vers `/`).

**Expérience** : image centrée, sans cadre ; carrousel de 5 images (SNCF) et 3 images (Geovelo) ; hauteur stable au survol de chaque puce (771 px constants) ; flèches clavier ← → opérationnelles ; aucun « Voir sur la carte » ; la puce « Cartographie embarquée » affiche la capture « Mon voyage » ; « Rayonnement » ne mentionne plus le directeur général.

**Formation** : pas de chevauchement sous-titre / dates ; logos GéoNum et Nantes Université dans la même boîte, centrés ; synthèses M1 / M2 / Licence courtes ; liens vers le site du master et les 2 PDF, ouverts dans un nouvel onglet avec `rel="noopener noreferrer"`.

**Compétences** : cartes de taille fixe, logos lisibles dans les deux thèmes (contraste minimal mesuré 5,4:1 clair, 7,1:1 sombre) ; aucune requête 404.

**Intérêts** : « triathlon, course à pied et vélo » présent ; traitement visuel homogène après correctif.

**Cartes** : pas de globe (0 `canvas`), 30 cartes en grille, les 30 s'ouvrent sans erreur (30/30, image ou vidéo chargée), aucune mention du globe ni de rotation.

**Contact** : ligne, soulignement du menu et pastille en vert Compétences (`#2fa84f`) ; deux colonnes à partir de 1000 px (Écrire + Ailleurs à gauche, CV à droite), une colonne à 999 px ; « Copier » copie l'adresse et affiche « Copié » ; GitHub « paulgllrt », LinkedIn « Paul Goullencourt », `https://www.linkedin.com/in/paul-goullencourt`.

**En-tête / pied de page** : statut court avec pastille verte ; à 390 px il passe sur une 2e ligne ; la phrase complète n'apparaît qu'une fois (bloc CV de Contact) ; plus de mention « Fonds de carte » dans le pied de page.

## Contrôles transverses

- Scroll horizontal : aucun (4 largeurs × 2 thèmes × 8 routes).
- Console : 0 erreur, 0 avertissement. Réseau : 0 réponse ≥ 400, 0 requête échouée (logos, PDF, images, sous `/portfolio/`).
- `axe-core` : 0 violation sur toutes les routes, thèmes et largeurs (390 et 1440 px).
- Focus visible sur chaque élément atteint au clavier ; ordre de tabulation logique, sauf point noté ci-dessous.
- Cibles tactiles ≥ 44 px à 390 px : OK (pied de page 44 px, menu mobile 44-48 px, boutons du plan 44 px).
- `alt` présent sur toutes les images (les vignettes des cartes sont dans un bouton nommé par `aria-label`, `alt=""`).
- `prefers-reduced-motion: reduce` : aucune animation en cours à l'accueil ; `flyTo` conditionné par `prefersReducedMotion()`.
- Titre, `<meta description>`, `og:title`, `og:description` propres à chaque route (« Parcours / Cartes / Contact / Page introuvable · Paul Goullencourt »). L'URL inconnue reprend la description par défaut.
- Sous `/portfolio/` (build + `preview`) : liens, images, logos, `cv.pdf`, routes `#/` fonctionnent.
- Confidentialité : aucun numéro de téléphone dans `src/`, `public/`, `dist/` ni dans `cv.pdf` ; rien de `CV/`, `real/`, `.backup/`, `30DMC_2026_archive/` dans `dist/`.
- Poids : plus aucune image servie > 400 Ko hors cartes plein format (`j14.webp`, 440 Ko).

### 10 plus gros fichiers de `dist/`

| Ko    | Fichier                                              |
| ----- | ---------------------------------------------------- |
| 4 160 | `cartes/2026/j13.mp4` (carte animée)                 |
| 1 068 | `assets/useMap-*.js` (MapLibre, chargé à la demande) |
| 704   | `cv.pdf`                                             |
| 448   | `cartes/2026/j14.webp` (carte plein format)          |
| 384   | `realisations/styles-vectoriels-sur-mesure-3.webp`   |
| 320   | `realisations/accessibilite-daltonisme.webp`         |
| 264   | `assets/index-*.js`                                  |
| 256   | `realisations/styles-vectoriels-sur-mesure-6.webp`   |
| 256   | `realisations/routing-multimodal-indoor-3.webp`      |
| 256   | `cartes/2026/j29.webp` (carte plein format)          |

## À décider

| #   | Sujet                  | Page / contexte                       | Détail et proposition                                                                                                                                                                                                                                                                                                                                               |
| --- | ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Historique git**     | tous                                  | Le CV brut avec téléphone est dans l'historique (commit initial, `origin` = GitLab interne). Avant toute publication sur GitHub : réécrire l'historique (`git filter-repo --path cv-paul-goullencourt.pdf --invert-paths`) puis forcer le push, ou publier depuis un dépôt neuf. Opération destructive, non faite                                                   |
| 2   | Chiffre incohérent     | `/cartes` et `/`                      | « plus de 1,8 million de vues » (`site.json` › `intros.cartes`) contre « 1,9 million » (`chiffres`). Texte éditorial non modifié                                                                                                                                                                                                                                    |
| 3   | Intérêts : intitulé    | `/?ligne=interets`                    | La checklist parle de « mobilités et transition écologique » ; le contenu dit « Écologie et mobilités douces ». Cette entrée et « Art moderne » n'ont pas de sous-titre à droite comme « Sports d'endurance » (données `sousTitre` nulles). L'entrée « Réalisation : référentiel cyclable » reste dans le JSON, masquée tant que `realisationsPubliees` est `false` |
| 4   | Libellé en dur         | `/?ligne=interets`                    | « Carte de mes traces : à venir » est codé dans `LigneSection.tsx` (règle projet : texte dans `src/content`). À déplacer ou retirer                                                                                                                                                                                                                                 |
| 5   | Ordre de tabulation    | `/contact`, ≥ 1000 px                 | Ordre DOM : Écrire → CV → Ailleurs (logique en une colonne). En deux colonnes, Tab saute de la colonne gauche à droite puis revient à gauche (Copier → CV → GitHub → LinkedIn). Option : placer « Ailleurs » avant le CV dans le DOM et réordonner en CSS sur mobile, mais l'ordre mobile serait alors décalé                                                       |
| 6   | Code mort globe        | `CartesGlobe.tsx`, `site.globePublie` | Invisible (`globePublie: false`) mais le chunk `CartesGlobe-*.js` (rotation, `easeTo`) est encore livré. Proposition : supprimer le composant, le drapeau et `cartesGlobe`                                                                                                                                                                                          |
| 7   | Réalisations masquées  | `dist/realisations/*.webp`            | Les images des Réalisations (~2 Mo) sont servies alors que la rubrique est masquée. À exclure du build tant qu'elle n'est pas publiée                                                                                                                                                                                                                               |
| 8   | Route `/carte`         | `CarteParcours`                       | Route encore déclarée (MapLibre, 1 Mo) mais non liée dans la navigation. À supprimer ou à documenter                                                                                                                                                                                                                                                                |
| 9   | Vidéo                  | `/cartes` J13                         | `j13.mp4` pèse 4,2 Mo ; à compresser si possible                                                                                                                                                                                                                                                                                                                    |
| 10  | Meta de l'URL inconnue | `/#/zzz`                              | Garde la description générique du site ; acceptable, à préciser si besoin                                                                                                                                                                                                                                                                                           |

## Non vérifié

- Lecteurs d'écran réels (VoiceOver, NVDA) : seuls `axe-core` et la navigation clavier ont été utilisés.
- Safari et Firefox : tests faits sous Chrome uniquement.
