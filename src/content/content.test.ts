// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cartes, cv, parcours, realisations, savoirs } from './index';

const PUBLIC = fileURLToPath(new URL('../../public/', import.meta.url));
const CONTENT = fileURLToPath(new URL('./', import.meta.url));

/** Valeurs présentes plusieurs fois dans la liste. */
function doublons(valeurs: string[]): string[] {
  return [...new Set(valeurs.filter((v, i) => valeurs.indexOf(v) !== i))];
}

const idsParcours = new Set(parcours.map((e) => e.id));

describe('Identifiants uniques', () => {
  const cas: [string, string[]][] = [
    ['parcours.json (id)', parcours.map((e) => e.id)],
    ['realisations.json (slug)', realisations.map((r) => r.slug)],
    ['savoirs.json (id)', savoirs.map((s) => s.id)],
    ['cartes.json (id)', cartes.map((c) => c.id)],
    ['cv.json (id des lignes)', cv.lignes.map((l) => l.id)],
    ['cv.json (id des stations)', cv.lignes.flatMap((l) => l.stations.map((s) => s.id))],
  ];

  it.each(cas)('%s', (fichier, valeurs) => {
    expect(doublons(valeurs), `Identifiants en double dans ${fichier}`).toEqual([]);
  });
});

describe('Références vers parcours.json', () => {
  it('chaque stationId de savoirs.json existe dans parcours.json', () => {
    const inconnus = savoirs
      .filter((s) => !idsParcours.has(s.stationId))
      .map((s) => `« ${s.nom} » → stationId « ${s.stationId} »`);
    expect(inconnus, 'savoirs.json référence des stations absentes de parcours.json').toEqual([]);
  });

  it('chaque parcoursId de cv.json existe dans parcours.json', () => {
    const inconnus = cv.lignes
      .flatMap((l) => l.stations)
      .filter((s) => s.parcoursId !== undefined && !idsParcours.has(s.parcoursId))
      .map((s) => `« ${s.titre} » → parcoursId « ${s.parcoursId} »`);
    expect(inconnus, 'cv.json référence des stations absentes de parcours.json').toEqual([]);
  });

  it('chaque parcoursIdsSupplementaires de cv.json existe et les titres de détail suivent', () => {
    const stations = cv.lignes.flatMap((l) => l.stations);
    const inconnus = stations
      .flatMap((s) => (s.parcoursIdsSupplementaires ?? []).map((id) => [s.titre, id] as const))
      .filter(([, id]) => !idsParcours.has(id))
      .map(([titre, id]) => `« ${titre} » → « ${id} »`);
    expect(inconnus).toEqual([]);
    const incoherents = stations
      .filter((s) => s.detailTitres)
      .filter(
        (s) =>
          s.detailTitres?.length !== 1 + (s.parcoursIdsSupplementaires?.length ?? 0) ||
          !s.parcoursId,
      )
      .map((s) => s.titre);
    expect(incoherents).toEqual([]);
  });

  it('les liensExternes de cv.json sont des URL https', () => {
    const invalides = cv.lignes
      .flatMap((l) => l.stations)
      .flatMap((s) => s.liensExternes ?? [])
      .filter((l) => !l.libelle || !/^https:\/\//.test(l.url));
    expect(invalides).toEqual([]);
  });
});

describe('Coordonnées', () => {
  it('les étapes de parcours.json sont en France métropolitaine', () => {
    const hors = parcours
      .filter((e) => e.lng < -5.5 || e.lng > 9.8 || e.lat < 41.3 || e.lat > 51.2)
      .map((e) => `${e.id} (${e.lng}, ${e.lat})`);
    expect(hors, 'Étapes hors de [-5.5, 41.3, 9.8, 51.2]').toEqual([]);
  });

  it('les cartes de cartes.json ont des coordonnées valides', () => {
    const invalides = cartes
      .filter((c) => !(c.lng >= -180 && c.lng <= 180 && c.lat >= -90 && c.lat <= 90))
      .map((c) => `${c.id} (${c.lng}, ${c.lat})`);
    expect(invalides, 'Coordonnées hors de [-180, -90, 180, 90]').toEqual([]);
  });
});

describe('Visuels des étapes', () => {
  const visuels = parcours.flatMap((e) => (e.visuels ?? []).map((v) => ({ e, v })));

  it('chaque puce existe dans « fait »', () => {
    const invalides = visuels
      .filter(
        ({ e, v }) => !Number.isInteger(v.puce) || v.puce < 0 || v.puce >= (e.fait ?? []).length,
      )
      .map(({ e, v }) => `${e.id} : puce ${v.puce}`);
    expect(invalides).toEqual([]);
  });

  it('chaque src existe dans public/ et chaque légende est renseignée', () => {
    const invalides = visuels
      .filter(({ v }) => !existsSync(`${PUBLIC}${v.src}`) || v.legende.trim() === '')
      .map(({ e, v }) => `${e.id} : ${v.src}`);
    expect(visuels.length).toBeGreaterThan(0);
    expect(invalides).toEqual([]);
  });
});

describe('Images des cartes', () => {
  it('images[0] est égale à image', () => {
    const differentes = cartes
      .filter((c) => c.images && c.images[0] !== c.image)
      .map((c) => `${c.id} (${c.image} ≠ ${c.images?.[0]})`);
    expect(differentes, 'images[0] doit être la couverture `image`').toEqual([]);
  });
});

describe('Bande de cartes de l’accueil', () => {
  it('accueilOrdre est un entier de 1 à 8, unique parmi les cartes à accueil: true', () => {
    const ordres = cartes.filter((c) => c.accueil).map((c) => c.accueilOrdre);
    expect(ordres).toHaveLength(8);
    for (const o of ordres) {
      expect(Number.isInteger(o) && (o ?? 0) >= 1 && (o ?? 0) <= 8, `accueilOrdre ${o}`).toBe(true);
    }
    expect(new Set(ordres).size).toBe(ordres.length);
  });
});

describe('Fichiers référencés dans public/', () => {
  const fichiers = [
    ...realisations.flatMap((r) => r.captures.map((c) => [`realisations.json (${r.slug})`, c.src])),
    ...cartes.flatMap((c) =>
      [...new Set([c.image, ...(c.images ?? []), ...(c.video ? [c.video] : [])])].map((src) => [
        `cartes.json (${c.id})`,
        src,
      ]),
    ),
    ['cv.json (pdf)', cv.pdf],
    ...parcours.flatMap((e) =>
      [e.logo, e.logoSombre].flatMap((logo) => (logo ? [[`parcours.json (${e.id})`, logo]] : [])),
    ),
    ...cv.lignes.flatMap((l) =>
      l.stations.flatMap((st) =>
        [st.logo, st.logoSombre].flatMap((logo) => (logo ? [[`cv.json (${st.id})`, logo]] : [])),
      ),
    ),
    ...savoirs.flatMap((s) => (s.logo ? [[`savoirs.json (${s.id})`, s.logo]] : [])),
  ];

  it('toutes les images et le PDF existent', () => {
    const manquants = fichiers
      .filter(([, chemin]) => !/^https?:\/\//.test(chemin ?? '') && !existsSync(PUBLIC + chemin))
      .map(([source, chemin]) => `${source} → public/${chemin}`);
    expect(manquants, 'Fichiers introuvables dans public/').toEqual([]);
  });
});

describe('Contenu à remplir', () => {
  const marqueurs = ['EXEMPLE', '[À compléter]'];
  const fichiersJson = [
    'site.json',
    'parcours.json',
    'realisations.json',
    'savoirs.json',
    'cartes.json',
    'cv.json',
  ];

  // Non bloquant : chaque fichier contenant encore des textes provisoires apparaît en « todo »
  // dans le rapport, avec le nombre d'occurrences. Supprimer ce bloc une fois tout rempli.
  const restants = fichiersJson.flatMap((fichier) => {
    const texte = readFileSync(CONTENT + fichier, 'utf8');
    return marqueurs
      .map((marqueur) => ({ fichier, marqueur, total: texte.split(marqueur).length - 1 }))
      .filter((r) => r.total > 0);
  });

  for (const { fichier, marqueur, total } of restants) {
    it.todo(`${fichier} : ${total} occurrence(s) de « ${marqueur} » à remplacer`);
  }
  if (restants.length === 0) it('aucun texte provisoire restant', () => undefined);
});
