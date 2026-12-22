export interface SiteLiens {
  github: string;
  linkedin: string;
  /** Vide : le lien n'est pas affiché. */
  osm: string;
}

export interface Chiffre {
  valeur: string;
  libelle: string;
}

export interface Intervention {
  titre: string;
  evenement: string;
  date: string;
  /** Vidéo de l'intervention (lien externe). */
  lien: string;
  /** Page du programme de l'événement (lien externe). */
  programme: string;
}

export interface Site {
  nom: string;
  titre: string;
  /** Mention courte affichée sous le nom dans l'en-tête. */
  signature: string;
  /** Statut de recherche court, affiché dans l'en-tête après la signature. */
  statutCourt: string;
  /** Page Contact : disponibilité, sous l'adresse email. */
  disponibilite: string;
  /** Page Contact : légende de la carte de localisation. */
  localisation: string;
  accroche: string;
  /** Ancienne accroche, conservée en données et non affichée. */
  accroche_precedente?: string;
  /** Ligne en mono sous le nom, en tête de l'accueil. */
  intro: string;
  /** Phrase de recherche d'emploi (non affichée sur l'accueil). */
  recherche: string;
  /** Légende sous l'aperçu du CV, sur l'accueil. */
  cvLegende: string;
  /** Phrases de présentation (non affichées sur l'accueil). */
  apropos: string;
  /** Ancien texte d'à-propos, conservé en données et non affiché. */
  apropos_long?: string;
  chiffres: Chiffre[];
  interventions: Intervention[];
  email: string;
  /** Faux : rubrique Réalisations masquée (menu, routes, liens), données conservées. */
  realisationsPubliees: boolean;
  liens: SiteLiens;
  /** Textes d'introduction des pages (liens au format `[libellé](/chemin)`). */
  intros: {
    realisations: string;
    contact: string;
    cartes: string;
    /** Page `/osm` : titre et texte d'introduction. */
    osm: { titre: string; texte: string };
  };
}

/** Compte OpenStreetMap, tel qu'écrit par scripts/osm-contributions.py. */
export interface OsmCompte {
  pseudo: string;
  contexte: string;
  /** Variable CSS de la couleur du compte (`--c-osm-…`). */
  couleur: string;
  /** URL du profil sur openstreetmap.org. */
  profil: string;
  /** Dates AAAA-MM-JJ du premier et du dernier changeset (null si aucun). */
  premier: string | null;
  dernier: string | null;
  changesets: number;
  modifications: number;
  /** Nom de l'éditeur → nombre de changesets. */
  editeurs: Record<string, number>;
}

/** Contenu de src/content/osm.json (données figées, régénérées par le script). */
export interface OsmDonnees {
  /** Date de génération AAAA-MM-JJ. */
  genere: string;
  comptes: OsmCompte[];
  /** « AAAA-MM-JJ » → pseudo → modifications ce jour-là. */
  jours: Record<string, Record<string, number>>;
  /** [lat, lon, modifications, index du compte] ; sans les changesets à très grande emprise. */
  points: [number, number, number, number][];
}

export interface VisuelEtape {
  /** Index de la puce dans `fait` (0 pour la première). */
  puce: number;
  /** Chemin relatif à `public/`. */
  src: string;
  legende: string;
}

export interface EtapeParcours {
  id: string;
  lieu: string;
  structure: string;
  /** Libellé court (boutons de filtre) ; par défaut « lieu · structure ». */
  libelleCourt?: string;
  /** Adresse du lieu, affichée sous le nom de la station. */
  adresse?: string;
  /** Logo de la structure : chemin relatif à `public/` (ex. `logos/geovelo.svg`). Sinon, son nom. */
  logo?: string;
  /** Variante du logo pour le thème sombre (mêmes proportions que `logo`). */
  logoSombre?: string;
  /** Dimensions du fichier logo (px), pour réserver la place avant son chargement. */
  logoLargeur?: number;
  logoHauteur?: number;
  role: string;
  periode: string;
  lng: number;
  lat: number;
  zoom: number;
  texte: string;
  appris: string[];
  /** Ce que Paul a fait : remplace `appris` dans la section Expérience de l'accueil. */
  fait?: string[];
  /** Images liées aux puces de `fait` (survol ou focus d'une puce). */
  visuels?: VisuelEtape[];
  /** Cartes produites pendant cette étape (formation), affichées à droite du détail. */
  cartes?: CarteEtape[];
  /** Liens vers des projets menés pendant cette étape (formation). */
  projets?: LienProjet[];
}

export interface CarteEtape {
  /** Chemin relatif à `public/`. */
  src: string;
  legende: string;
}

export interface LienProjet {
  libelle: string;
  url: string;
}

export interface Capture {
  /** Chemin relatif à `public/` (ex. `realisations/projet-1.svg`) ou URL absolue. */
  src: string;
  legende: string;
}

export interface Presentation {
  evenement: string;
  date: string;
  video?: string;
  slides?: string;
}

/** Fiche technique courte, affichée dans le bloc « À la une ». */
export interface FicheRealisation {
  donnees?: string;
  avec?: string;
  enProduction?: string;
}

/**
 * Textes des sections. Paragraphes séparés par une ligne vide ;
 * liens au format `[libellé](/chemin)` ou `[libellé](https://…)`.
 */
export interface SectionsRealisation {
  contexte: string;
  donnees: string;
  methode: string;
  resultat: string;
}

export interface Realisation {
  slug: string;
  titre: string;
  resume: string;
  annee: string;
  structure: string;
  technos: string[];
  aLaUne?: boolean;
  confidentiel?: boolean;
  presenteeA?: Presentation;
  fiche?: FicheRealisation;
  captures: Capture[];
  sections: SectionsRealisation;
  lng?: number;
  lat?: number;
  /** `true` : la fiche s'affiche dans la rangée de l'accueil, avant les cartes. */
  accueil?: boolean;
}

export interface StationCv {
  id: string;
  titre: string;
  sousTitre?: string;
  periode?: string;
  lieu?: string;
  /**
   * Lignes de dates complètes (« depuis oct. 2025 · CDD · Nantes ») ;
   * remplacent `periode` et `lieu` dans l'affichage.
   */
  periodes?: string[];
  /** Logo de l'établissement (même forme que sur EtapeParcours). */
  logo?: string;
  logoSombre?: string;
  logoLargeur?: number;
  logoHauteur?: number;
  /** Texte alternatif du logo (ce qu'il représente). */
  logoAlt?: string;
  /** Identifiant d'une étape de parcours.json (détail affiché dans Expérience). */
  parcoursId?: string;
  points?: string[];
  /** Étapes de parcours.json supplémentaires, détaillées après `parcoursId` (ex. M1 d'un master). */
  parcoursIdsSupplementaires?: string[];
  /** Intitulés des sous-blocs de détail, dans l'ordre de `parcoursId` puis `parcoursIdsSupplementaires`. */
  detailTitres?: string[];
  /** Liens externes (site de la formation, plaquette PDF), affichés dans le détail. */
  liensExternes?: { libelle: string; url: string }[];
  /** Liens internes (chemin du routeur, ex. `/cartes?carte=2026-j25`). */
  liens?: { texte: string; chemin: string }[];
}

export interface LigneCv {
  id: string;
  nom: string;
  /** Nom du token CSS de la couleur de ligne (ex. `--c-parcours`). */
  couleur: string;
  stations: StationCv[];
}

export interface Cv {
  recherche: string;
  /** Chemin du PDF dans `public/`. */
  pdf: string;
  lignes: LigneCv[];
}

export interface Savoir {
  id: string;
  /** Bloc de compétences (mêmes intitulés que la ligne Savoirs du CV). */
  bloc: string;
  nom: string;
  /** Logo fourni : chemin relatif à `public/` (ex. `logos/qgis.svg`). Prioritaire sur l'icône. */
  logo?: string;
  /** Étape de parcours.json où ce savoir a été acquis. */
  stationId: string;
  /** Valeur exacte du filtre `?techno=` de la page Réalisations : le savoir devient un lien. */
  techno?: string;
}

/** Une carte du 30 Day Map Challenge. */
export interface Carte {
  id: string;
  titre: string;
  /** Jour du défi (1 à 30). */
  jour: number;
  theme: string;
  /** Édition (année). */
  annee: number;
  /** Endroit représenté par la carte. */
  lng: number;
  lat: number;
  lieu: string;
  /** Chemin relatif à `public/` (ex. `cartes/2024-j01.svg`), format 4:5. */
  image: string;
  /** Texte de présentation de la carte. */
  texte: string;
  /** Toutes les images (carrousel) ; `images[0]` est égale à `image`. */
  images?: string[];
  /** Données utilisées (affiché « Données »). */
  sources?: string;
  /** Méthode de traitement (affiché « Traitement »). */
  traitement?: string;
  /** Audience LinkedIn, ex. `12 400 vues` (affiché « LinkedIn · … »). */
  vues?: string;
  /** URL du post LinkedIn : la mention des vues devient un lien externe. */
  lien?: string;
  /** `true` : la carte s'affiche dans la rangée de l'accueil. */
  accueil?: boolean;
  /** Rang (1 à 8) dans la bande de l'accueil, pour les cartes à `accueil: true`. */
  accueilOrdre?: number;
  /** Vidéo MP4 (chemin dans public/) affichée à la place de l'image en grand. */
  video?: string;
}
