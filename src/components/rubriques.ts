export type RubriqueId = 'parcours' | 'realisations' | 'cartes' | 'contact';

export interface SousRubrique {
  label: string;
  /** Chemin, avec éventuellement une requête (`/?ligne=formation`). */
  path: string;
  /** Variable CSS de la couleur de la station ; par défaut celle de la rubrique. */
  couleur?: string;
}

export interface Rubrique {
  id: RubriqueId;
  label: string;
  path: string;
  /** Variable CSS de la couleur de ligne. */
  couleur: string;
  /** Pastille de station affichée dans la navigation. */
  pastille: boolean;
  /** Sous-pages, affichées en embranchement de ligne sous l'onglet. */
  sousRubriques?: readonly SousRubrique[];
}

import { cv, projetsPublies, realisationsPubliees } from '../content';

const TOUTES: readonly Rubrique[] = [
  {
    id: 'parcours',
    label: 'Parcours',
    path: '/',
    couleur: '--c-parcours',
    pastille: true,
    // Une station par ligne du CV, chacune dans sa couleur.
    sousRubriques: cv.lignes.map((l) => ({
      label: l.nom,
      path: `/?ligne=${l.id}`,
      couleur: l.couleur,
    })),
  },
  {
    id: 'realisations',
    label: 'Réalisations',
    path: '/realisations',
    couleur: '--c-realisations',
    pastille: true,
    sousRubriques: [
      ...(projetsPublies ? [{ label: 'Projets', path: '/realisations' }] : []),
      { label: 'OpenStreetMap', path: '/realisations/osm' },
      { label: 'Code', path: '/realisations/code' },
    ],
  },
  { id: 'cartes', label: 'Cartes', path: '/cartes', couleur: '--c-cartes', pastille: true },
  { id: 'contact', label: 'Contact', path: '/contact', couleur: '--c-savoirs', pastille: true },
];

export const RUBRIQUES: readonly Rubrique[] = TOUTES.filter(
  (r) => r.id !== 'realisations' || realisationsPubliees,
);

export function getRubrique(id: RubriqueId): Rubrique {
  const rubrique = TOUTES.find((r) => r.id === id);
  if (!rubrique) throw new Error(`Rubrique inconnue : ${id}`);
  return rubrique;
}
