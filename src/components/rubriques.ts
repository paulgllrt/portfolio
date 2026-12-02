export type RubriqueId = 'parcours' | 'realisations' | 'cartes' | 'contact';

export interface Rubrique {
  id: RubriqueId;
  label: string;
  path: string;
  /** Variable CSS de la couleur de ligne. */
  couleur: string;
  /** Pastille de station affichée dans la navigation. */
  pastille: boolean;
}

import { realisationsPubliees } from '../content';

const TOUTES: readonly Rubrique[] = [
  { id: 'parcours', label: 'Parcours', path: '/', couleur: '--c-parcours', pastille: true },
  {
    id: 'realisations',
    label: 'Réalisations',
    path: '/realisations',
    couleur: '--c-realisations',
    pastille: true,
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
