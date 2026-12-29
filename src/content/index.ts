import type { Carte, Cv, Depot, EtapeParcours, Realisation, Savoir, Site } from './types';
import siteData from './site.json';
import parcoursData from './parcours.json';
import realisationsData from './realisations.json';
import savoirsData from './savoirs.json';
import cartesData from './cartes.json';
import cvData from './cv.json';
import depotsData from './depots.json';

// Les annotations font vérifier la forme des JSON par TypeScript à la compilation.
export const site: Site = siteData;
export const realisationsPubliees = site.realisationsPubliees;
/** Fiches projets visibles (onglet Projets, liens vers les fiches). */
export const projetsPublies = realisationsPubliees && site.projetsPublies;
export const parcours: EtapeParcours[] = parcoursData;
export const realisations: Realisation[] = realisationsData;
export const savoirs: Savoir[] = savoirsData;
export const cartes: Carte[] = cartesData;
export const cv: Cv = cvData;
export const depots: Depot[] = depotsData;

export type * from './types';

/** Étape du parcours par identifiant. */
export function etapeParcours(id: string): EtapeParcours | undefined {
  return parcours.find((etape) => etape.id === id);
}

/**
 * Lignes de dates de cv.json pour une étape de parcours (via `parcoursId`).
 * Si certaines lignes citent le lieu de l'étape, seules celles-ci sont gardées.
 */
export function periodesEtape(etape: EtapeParcours): string[] | undefined {
  const station = cv.lignes.flatMap((l) => l.stations).find((s) => s.parcoursId === etape.id);
  const lignes = station?.periodes;
  if (!lignes?.length) return undefined;
  const locales = lignes.filter((p) => p.includes(etape.lieu));
  return locales.length > 0 ? locales : lignes;
}

/** Libellé court d'une étape : « Tours · Geovelo ». */
export function libelleEtape(etape: EtapeParcours): string {
  return etape.libelleCourt ?? `${etape.lieu} · ${etape.structure}`;
}

/** Code du jour d'une carte : « J07 ». */
export function codeJour(carte: Carte): string {
  return `J${String(carte.jour).padStart(2, '0')}`;
}
