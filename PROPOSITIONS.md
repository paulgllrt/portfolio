# Propositions d'amélioration

Dix idées, de la plus utile à la moins utile. Aucune n'est implémentée.
Effort : **S** (quelques heures), **M** (un à deux jours), **L** (plusieurs jours).

| #   | Idée                                       | Pour qui                             | Effort |
| --- | ------------------------------------------ | ------------------------------------ | ------ |
| 1   | Pré-rendu des pages et aperçus par page    | recruteur                            | M      |
| 2   | Version anglaise                           | recruteur, cartographe international | L      |
| 3   | CV PDF généré depuis `cv.json`             | recruteur                            | M      |
| 4   | Bouton « Partager » sur stations et fiches | recruteur, cartographe               | S      |
| 5   | Tests de bout en bout et audit a11y en CI  | développeur                          | M      |
| 6   | Auto-hébergement des tuiles (PMTiles)      | cartographe, développeur             | M      |
| 7   | Images responsives (AVIF/WebP, `srcset`)   | tous                                 | S/M    |
| 8   | Relief ombré discret sous la carte         | cartographe                          | M      |
| 9   | Statistiques de visite sans cookies        | Paul                                 | S      |
| 10  | Page 404 cartographique                    | tous                                 | S      |

## 1. Pré-rendu des pages et aperçus par page

- **Apport** : aujourd'hui, LinkedIn et les moteurs de recherche ne voient que `index.html` (HashRouter, rendu côté client). Partager une réalisation affiche donc l'aperçu générique du site. Avec un HTML pré-rendu par route (titre, description, image Open Graph propres à chaque fiche), un recruteur qui reçoit le lien d'une étude de cas voit tout de suite le bon titre et la bonne capture. Le référencement en profite aussi.
- **Comment** : passer à `BrowserRouter` (avec `404.html` pour GitHub Pages) et générer un HTML par route au build (`react-dom/server` dans un script, ou un plugin de génération statique).
- **Fichiers** : `src/App.tsx`, `src/main.tsx`, `vite.config.ts`, nouveau `scripts/prerender.mjs`, `.github/workflows/deploy.yml`, `src/components/documentMeta.ts`.

## 2. Version anglaise

- **Apport** : ouvre le portfolio aux recrutements hors de France et à la communauté OSM internationale (State of the Map). Les titres des réalisations et les savoirs sont déjà très « techniques », la traduction est donc courte.
- **Comment** : un dossier de contenu par langue (`src/content/fr`, `src/content/en`), des libellés d'interface dans un dictionnaire, un préfixe de route `/en/` et un sélecteur de langue dans le Header. Le test de contenu vérifierait que les deux langues ont les mêmes identifiants.
- **Fichiers** : `src/content/*`, `src/components/rubriques.ts`, `src/components/Header.tsx`, tous les composants qui contiennent des libellés, `src/App.tsx`, `src/content/content.test.ts`.

## 3. CV PDF généré depuis `cv.json`

- **Apport** : le PDF téléchargé par un recruteur est toujours identique au CV en ligne. Aujourd'hui, `public/cv.pdf` est un fichier provisoire à maintenir à la main.
- **Comment** : la feuille d'impression A4 existe déjà. Un script Playwright imprime `/#/cv` en PDF pendant la CI, avec une police embarquée et des métadonnées PDF (titre, auteur).
- **Fichiers** : nouveau `scripts/cv-pdf.mjs`, `.github/workflows/deploy.yml`, `package.json`, `public/cv.pdf`.

## 4. Bouton « Partager » sur les stations et les fiches

- **Apport** : les liens profonds existent déjà (`?station=`, `?techno=`, `/realisations/:slug`), mais il faut copier l'adresse soi-même. Un bouton « Copier le lien » (avec le menu de partage natif sur mobile, `navigator.share`) facilite l'envoi d'une étape précise à un collègue.
- **Fichiers** : `src/components/StationPanel.tsx`, `src/pages/Realisation.tsx`, `src/components/CopyEmail.tsx` (logique de copie à mutualiser).

## 5. Tests de bout en bout et audit d'accessibilité en CI

- **Apport** : les vérifications faites à la main pendant la relecture deviendraient automatiques à chaque push : navigation, rendu WebGL des cartes, modale au clavier, impression du CV sur une page, absence de scroll horizontal à 360 px, contrastes (axe-core).
- **Fichiers** : nouveaux `playwright.config.ts` et `e2e/*.spec.ts`, `package.json`, `.github/workflows/deploy.yml`.

## 6. Auto-hébergement des tuiles (extrait PMTiles)

- **Apport** : plus de dépendance à un service tiers (OpenFreeMap, clé Protomaps). Le chargement est plus rapide et prévisible, et c'est cohérent avec le projet « fonds de carte souverains » présenté dans les réalisations. Un cartographe le remarquera.
- **Comment** : `pmtiles extract` sur l'emprise utile (France et quelques villes des cartes), publié sur un stockage compatible avec les requêtes HTTP Range et CORS (GitHub Releases ne convient pas ; R2, S3 ou un serveur personnel oui), puis `VITE_PMTILES_URL` en variable du dépôt. La logique de bascule existe déjà.
- **Fichiers** : `README.md`, `.env.example`, variables du dépôt, éventuellement `src/map/basemap.ts` (glyphes et sprites auto-hébergés).

## 7. Images responsives

- **Apport** : les captures et les cartes réelles seront probablement de gros PNG. Des variantes AVIF/WebP à plusieurs largeurs (`srcset`, `sizes`) réduisent fortement le poids sur mobile.
- **Fichiers** : nouveau `scripts/images.mjs` (sharp), `src/components/assetUrl.ts`, `Gallery.tsx`, `FeaturedRealisation.tsx`, `CartesGrille.tsx`, `CartesGlobe.tsx`, `Lightbox.tsx`.

## 8. Relief ombré discret sous la carte

- **Apport** : un ombrage très léger (couleur `--contour`, faible opacité) renforce l'esthétique « feuille de levé » et montre un savoir-faire cartographique. Il est utile sur la carte du parcours (Massif central entre Lyon et Saint-Étienne).
- **Comment** : source `raster-dem` (tuiles Terrarium ouvertes) et couche `hillshade` insérée sous les routes, désactivée sur le globe.
- **Fichiers** : `src/map/basemap.ts`, `src/map/colors.ts`, `README.md` (attribution des données d'altitude).

## 9. Statistiques de visite sans cookies

- **Apport** : savoir quelles réalisations sont consultées et d'où viennent les visites (LinkedIn, GitHub), sans bandeau de consentement.
- **Comment** : GoatCounter ou Plausible (hébergé ou auto-hébergé), un script dans `index.html`, des événements pour « Télécharger le CV » et « Copier l'e-mail », et une mention dans le footer.
- **Fichiers** : `index.html`, `src/pages/Cv.tsx`, `src/components/CopyEmail.tsx`, `src/components/Footer.tsx`.

## 10. Page 404 cartographique

- **Apport** : un clin d'œil mémorable, dans le style du site. Par exemple une petite carte « Hors des limites de la feuille » avec les coordonnées de l'adresse demandée et la ligne du réseau qui ramène à l'accueil.
- **Fichiers** : `src/pages/NotFound.tsx`, nouveau `src/pages/NotFound.css`.

---

## Déjà en place parmi les pistes évoquées

- **Mode sombre de la carte** : le fond est restylé avec les tokens lus au runtime et suit `prefers-color-scheme`, y compris lors d'un changement en cours de visite. Une bascule manuelle clair/sombre pourrait compléter (effort S).
- **Impression du CV** : feuille A4 dédiée, une page, sans header ni footer.
- **Partage d'une station par lien** : `/#/?station=<id>`, et `/#station=<id>` est redirigé (seul le bouton manque, voir l'idée 4).

## Ce que je n'ai pas pu vérifier moi-même

- **Vrais appareils mobiles** (Safari iOS, Chrome Android) : gestes à deux doigts sur les cartes, menu, modale. Les tests ont été faits dans Chrome headless avec des tailles d'écran simulées.
- **Lecteurs d'écran** (VoiceOver, NVDA, TalkBack) : la structure (titres, régions, `aria-live`, `aria-pressed`) est vérifiée dans le DOM, pas à l'écoute.
- **Firefox et Safari** : `<dialog>`, `zoom` à l'impression du CV, rendu WebGL du globe.
- **Déploiement GitHub Pages** : le workflow n'a jamais tourné (dépôt non encore créé), ni les versions d'actions `@v5`/`@v6`/`@v7` en conditions réelles.
- **Aperçu LinkedIn** : il faut le Post Inspector de LinkedIn sur l'URL déployée.
- **Tuiles Protomaps** : la clé API n'a pas été testée (pas de clé) ; le fichier PMTiles a été testé avec CORS désactivé localement (le serveur réel doit autoriser CORS et les requêtes Range).
- **Contrastes des textes dessinés dans les cartes** (labels MapLibre) : hors du DOM, donc hors de l'audit automatique ; ils ont été vérifiés à l'œil.
- **Performance sur un appareil modeste** (score Lighthouse, GPU réel) : les tests WebGL ont utilisé le rendu logiciel SwiftShader.
- **Polices Google Fonts et RGPD** : chargées depuis Google ; un auto-hébergement des fichiers `.woff2` éviterait ce transfert vers un tiers.
- **Glyphes de la police des labels** : seules les plages 0-255, 256-511 et 8192-8447 d'Archivo sont générées ; un toponyme avec d'autres caractères s'afficherait sans eux.
