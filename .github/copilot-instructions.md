# Règles du projet : portfolio de Paul Goullencourt

## Le projet

Portfolio d'un géomaticien / ingénieur carto web. Site statique, déployé sur GitHub Pages. Stack : React 18 + Vite + TypeScript strict + react-router-dom (HashRouter) + maplibre-gl v5 + pmtiles + @protomaps/basemaps. Langue de l'interface : français.

## Règles de code

- Structure : `src/components`, `src/pages`, `src/map`, `src/content`, `src/styles`.
- Tout le contenu vient de `src/content/*.json`. Aucun texte en dur dans les composants, sauf les libellés d'interface.
- CSS simple avec variables (fichier `src/styles/tokens.css`), un fichier CSS par composant si besoin. Pas de Tailwind, pas de bibliothèque d'UI (pas de MUI, Chakra, shadcn…), pas de bibliothèque de scrollytelling.
- Une seule instance MapLibre par composant carte : création dans `useEffect`, `map.remove()` au démontage. Un hook partagé `src/map/useMap.ts`.
- Accessible : tout ce qui est cliquable sur une carte existe aussi en liste HTML ; vrais `<button>` et `<a>` ; focus visible ; `aria-label` sur les cartes.
- `prefers-reduced-motion` : pas d'animation de caméra (`jumpTo` au lieu de `flyTo`), pas de rotation.
- Responsive de 360 px à 1440 px, jamais de scroll horizontal. Images en `loading="lazy"`.
- Ne jamais inventer de vrais textes biographiques : mettre des données marquées « EXEMPLE ».
- À la fin de chaque tâche : `npm run build` doit passer sans erreur ni warning TypeScript.

## Direction visuelle « Feuille de levé + lignes de réseau »

Une carte topographique moderne, claire et sobre (fond papier, filets fins), sur laquelle le parcours est tracé comme une ligne de plan de transport. Le site doit vieillir bien et ne pas ressembler à un site généré par IA.

À ÉVITER absolument : dégradés, glassmorphism, ombres portées, coins très arrondis, cartes « card » avec ombre, emojis, grand titre centré plein écran, animations au scroll partout, violet/bleu néon.

À FAIRE : filets de 1 px, listes en tableau, grilles alignées, vrais détails cartographiques (coordonnées, échelle, attribution), une seule animation soignée par page.

### Tokens (`src/styles/tokens.css`)

```css
:root {
  --paper: #f3f4ef;
  --sheet: #fbfcf9;
  --ink: #1c2320;
  --muted: #5b6660;
  --rule: #d5dbd3;
  --line: #6b6f72; /* ligne principale du réseau */
  --c-parcours: #e0362c; /* rouge : parcours / formation */
  --c-realisations: #3a6fc4; /* bleu */
  --c-savoirs: #2fa84f; /* vert */
  --c-cartes: #f2b705; /* jaune */
  --hydro: #2b6cb0;
  --contour: #a8683f;
  --f-display: 'Archivo', 'Arial Narrow', system-ui, sans-serif;
  --f-body: 'Source Sans 3', 'Segoe UI', system-ui, sans-serif;
  --f-mono: 'IBM Plex Mono', ui-monospace, Menlo, monospace;
}

@media (prefers-color-scheme: dark) {
  :root {
    --paper: #121815;
    --sheet: #19201c;
    --ink: #e5eae3;
    --muted: #9aa69f;
    --rule: #2c3530;
    --line: #8a9094;
  }
}
```

- Polices Google Fonts : Archivo (titres ; toponymes en majuscules, `letter-spacing: .15em`), Source Sans 3 (texte), IBM Plex Mono (dates, coordonnées, métadonnées).
- Chaque rubrique a sa couleur de ligne : pastille ronde (cercle blanc cerclé de la couleur) dans la navigation, et filet épais de 6 px sous le titre de la page.
- Navigation : Parcours (rouge) · Réalisations (bleu) · Cartes (jaune) · Savoirs (vert) · CV (gris) · Contact.

## Fond de carte (`src/map/basemap.ts`)

Ordre des sources :

1. `VITE_PMTILES_URL` défini → fichier `.pmtiles` auto-hébergé (protocole pmtiles enregistré), style construit avec @protomaps/basemaps.
2. Sinon `VITE_PROTOMAPS_KEY` défini → `https://api.protomaps.com/tiles/v4/{z}/{x}/{y}.mvt?key=…` avec @protomaps/basemaps.
3. Sinon → style `https://tiles.openfreemap.org/styles/positron`.

Si la source choisie échoue (événement `error` de la carte), basculer sur OpenFreeMap.

Restyler avec les tokens : terre `--paper`, eau `--hydro` très pâle, routes discrètes, labels `--muted`. Attribution « © OpenStreetMap contributors · Protomaps ». Les couleurs sont lues au runtime avec `getComputedStyle` pour suivre le mode sombre.
