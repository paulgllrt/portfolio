import type { LigneCv } from '../content';

export interface Point {
  x: number;
  y: number;
}

export type PlanMode = 'reseau' | 'vertical';

/** Paramètres du dessin (px CSS). */
export const PLAN = {
  rayon: 24, // rayon des coins arrondis
  coude: 48, // longueur (horizontale et verticale) du coude à 45°
  descente: 32, // descente verticale entre la correspondance et le coude
  troncEpaisseur: 10,
  ligneEpaisseur: 8,
  ecart: 32, // espace vertical entre deux stations
  texte: 28, // distance entre l'axe de la ligne et le texte
  entete: 40, // place réservée au nom de ligne au-dessus du tronc
  margeDroite: 28,
  largeurMinColonne: 250,
} as const;

/**
 * Points de passage d'une branche, relatifs à sa correspondance sur le tronc :
 * descente verticale, coude à 45° vers la gauche, puis verticale jusqu'au terminus.
 */
const BRANCHE: Point[] = [
  { x: 0, y: 0 },
  { x: 0, y: PLAN.descente },
  { x: -PLAN.coude, y: PLAN.descente + PLAN.coude },
];

/** Décalage vertical entre l'axe d'une station et le haut de son texte. */
const TEXTE_HAUT = 12;
/** Espace entre le bas du nom de ligne et le tronc : rayon extérieur de la correspondance (15) + 12. */
const NOM_BAS = 27;

export interface StationPlacee {
  id: string;
  ligneId: string;
  x: number;
  y: number;
  texte: { left: number; top: number; width: number };
}

export interface LignePlacee {
  id: string;
  couleur: string;
  d: string;
  correspondance: Point;
  nom: { left: number; top: number; width: number };
}

export interface PlanLayout {
  width: number;
  height: number;
  tronc: string;
  lignes: LignePlacee[];
  stations: StationPlacee[];
}

/** Hauteur mesurée d'un bloc de texte (clé `station:<id>` ou `ligne:<id>`). */
export type Hauteurs = Record<string, number | undefined>;

const hauteur = (h: Hauteurs, cle: string, defaut: number) => h[cle] ?? defaut;

/**
 * Polyligne à coins arrondis par des arcs de cercle de rayon `rayon`
 * (réduit si un segment est trop court).
 */
export function cheminArrondi(points: Point[], rayon: number): string {
  if (points.length < 2) return '';
  const first = points[0] as Point;
  let d = `M${first.x} ${first.y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1] as Point;
    const p = points[i] as Point;
    const b = points[i + 1] as Point;
    const l1 = Math.hypot(p.x - a.x, p.y - a.y);
    const l2 = Math.hypot(b.x - p.x, b.y - p.y);
    const u = { x: (p.x - a.x) / l1, y: (p.y - a.y) / l1 };
    const v = { x: (b.x - p.x) / l2, y: (b.y - p.y) / l2 };
    const angle = Math.acos(Math.max(-1, Math.min(1, u.x * v.x + u.y * v.y)));
    if (angle < 1e-6) {
      d += ` L${p.x} ${p.y}`;
      continue;
    }
    const tan = Math.tan(angle / 2);
    const t = Math.min(rayon * tan, l1 / 2, l2 / 2);
    const r = t / tan;
    const sweep = u.x * v.y - u.y * v.x > 0 ? 1 : 0;
    d += ` L${fmt(p.x - u.x * t)} ${fmt(p.y - u.y * t)}`;
    d += ` A${fmt(r)} ${fmt(r)} 0 0 ${sweep} ${fmt(p.x + v.x * t)} ${fmt(p.y + v.y * t)}`;
  }
  const last = points[points.length - 1] as Point;
  return `${d} L${last.x} ${last.y}`;
}

const fmt = (n: number) => Math.round(n * 100) / 100;

/** Empile les stations d'une ligne à partir de `y0` ; renvoie le bas du dernier texte. */
function empiler(
  ligne: LigneCv,
  x: number,
  y0: number,
  largeurTexte: number,
  h: Hauteurs,
  out: StationPlacee[],
): { dernierY: number; bas: number } {
  let y = y0;
  let dernierY = y0;
  let bas = y0;
  for (const station of ligne.stations) {
    const top = y - TEXTE_HAUT;
    const haut = hauteur(h, `station:${station.id}`, 96);
    out.push({
      id: station.id,
      ligneId: ligne.id,
      x,
      y,
      texte: { left: x + PLAN.texte, top, width: largeurTexte },
    });
    dernierY = y;
    bas = top + haut;
    y += Math.max(haut, 48) + PLAN.ecart;
  }
  return { dernierY, bas };
}

/** Plan en réseau : tronc horizontal (en lacet si plusieurs rangées), une branche par ligne. */
function layoutReseau(lignes: LigneCv[], width: number, h: Hauteurs): PlanLayout {
  const colonnes = width >= PLAN.largeurMinColonne * 4 ? 4 : 2;
  const rangees = Math.ceil(lignes.length / colonnes);
  const largeurColonne = width / colonnes;
  const xFin = width - PLAN.troncEpaisseur / 2 - 1;
  const stations: StationPlacee[] = [];
  const placees: LignePlacee[] = [];
  const troncPoints: Point[] = [];

  // Les noms de ligne sont posés au-dessus du tronc : leur hauteur mesurée fixe la place réservée.
  const entete = (r: number) => {
    const noms = lignes
      .slice(r * colonnes, (r + 1) * colonnes)
      .map((l) => hauteur(h, `ligne:${l.id}`, 22));
    return Math.max(PLAN.entete, ...noms.map((n) => n + NOM_BAS + 4));
  };

  let yTronc = entete(0);
  let bas = yTronc;
  for (let r = 0; r < rangees; r++) {
    // Le tronc parcourt les rangées en lacet : gauche → droite, puis droite → gauche…
    const versDroite = r % 2 === 0;
    troncPoints.push({ x: versDroite ? 0 : xFin, y: yTronc });
    troncPoints.push({ x: versDroite ? xFin : 0, y: yTronc });

    let basRangee = yTronc;
    for (let c = 0; c < colonnes; c++) {
      const ligne = lignes[r * colonnes + c];
      if (!ligne) continue;
      const correspondance = { x: c * largeurColonne + 16 + PLAN.coude, y: yTronc };
      const passage = BRANCHE.map((p) => ({
        x: correspondance.x + p.x,
        y: correspondance.y + p.y,
      }));
      const coude = passage[passage.length - 1] as Point;
      const largeurTexte =
        largeurColonne - (coude.x - c * largeurColonne) - PLAN.texte - PLAN.margeDroite;
      const { dernierY, bas: basLigne } = empiler(
        ligne,
        coude.x,
        coude.y + 44,
        largeurTexte,
        h,
        stations,
      );
      placees.push({
        id: ligne.id,
        couleur: ligne.couleur,
        d: cheminArrondi([...passage, { x: coude.x, y: dernierY }], PLAN.rayon),
        correspondance,
        nom: {
          left: correspondance.x - 10,
          top: yTronc - NOM_BAS - hauteur(h, `ligne:${ligne.id}`, 22),
          width: largeurColonne - 56,
        },
      });
      basRangee = Math.max(basRangee, basLigne);
    }
    bas = basRangee;
    // Rangée suivante : le tronc descend le long du bord puis repart en sens inverse.
    if (r < rangees - 1) yTronc = basRangee + 40 + entete(r + 1);
  }

  return {
    width,
    height: Math.ceil(bas + 16),
    tronc: cheminArrondi(dedoublonner(troncPoints), PLAN.rayon),
    lignes: placees,
    stations,
  };
}

/** Plan vertical (mobile) : une seule ligne, les rubriques se suivent avec leur couleur. */
function layoutVertical(lignes: LigneCv[], width: number, h: Hauteurs): PlanLayout {
  const x = 14;
  const largeurTexte = width - x - PLAN.texte;
  const stations: StationPlacee[] = [];
  const placees: LignePlacee[] = [];
  const troncs: string[] = [];
  let departTronc = 0;
  let basPrecedent = 0;

  lignes.forEach((ligne, index) => {
    const correspondance = { x, y: index === 0 ? 24 : basPrecedent + 36 };
    // Tronçon gris : du terminus de la rubrique précédente à la correspondance suivante.
    troncs.push(`M${x} ${departTronc} L${x} ${correspondance.y}`);
    const nomHaut = hauteur(h, `ligne:${ligne.id}`, 24);
    const { dernierY, bas } = empiler(
      ligne,
      x,
      correspondance.y + Math.max(nomHaut, 24) + 40,
      largeurTexte,
      h,
      stations,
    );
    placees.push({
      id: ligne.id,
      couleur: ligne.couleur,
      d: `M${x} ${correspondance.y} L${x} ${dernierY}`,
      correspondance,
      nom: { left: x + PLAN.texte - 12, top: correspondance.y - nomHaut / 2, width: largeurTexte },
    });
    departTronc = dernierY;
    basPrecedent = bas;
  });

  return {
    width,
    height: Math.ceil(basPrecedent + 16),
    tronc: troncs.join(' '),
    lignes: placees,
    stations,
  };
}

function dedoublonner(points: Point[]): Point[] {
  return points.filter((p, i) => {
    const prev = points[i - 1];
    return !prev || prev.x !== p.x || prev.y !== p.y;
  });
}

export function calculerPlan(
  mode: PlanMode,
  lignes: LigneCv[],
  width: number,
  hauteurs: Hauteurs,
): PlanLayout {
  return mode === 'vertical'
    ? layoutVertical(lignes, width, hauteurs)
    : layoutReseau(lignes, width, hauteurs);
}
