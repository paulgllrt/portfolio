import type { ReactNode } from 'react';

/** Pictogrammes au trait (24 × 24) des savoirs sans logo officiel, par id de savoir. */
export const PICTOS_COMPETENCES: Record<string, ReactNode> = {
  photogrammetrie: (
    <>
      <path d="M4 8h3l1.5-2h7L17 8h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  'accessibilite-des-cartes': (
    <>
      <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  'gestion-de-projet-sig': (
    <>
      <rect x="9" y="3" width="6" height="4" />
      <rect x="3" y="17" width="6" height="4" />
      <rect x="15" y="17" width="6" height="4" />
      <path d="M12 7v5M6 17v-5h12v5" />
    </>
  ),
  'methodes-agiles': (
    <>
      <path d="M19 8a8 8 0 0 0-14 1M5 16a8 8 0 0 0 14-1" />
      <path d="M5 4v5h5M19 20v-5h-5" />
    </>
  ),
  'flux-ogc-wms-wfs': (
    <>
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="12" r="3" />
      <path d="M9 12h6" />
    </>
  ),
  'sql-pl-pgsql': (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
  'pmtiles-geojson': (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
  'releves-gnss-rtk-centipede': (
    <>
      <path d="M12 9v12M8 21l4-4 4 4" />
      <circle cx="12" cy="6" r="3" />
      <path d="M7.5 2.5a6 6 0 0 0 0 7M16.5 2.5a6 6 0 0 1 0 7" />
    </>
  ),
  teledetection: (
    <>
      <rect x="10" y="4" width="4" height="7" />
      <path d="M3 5.5h6v4H3zM15 5.5h6v4h-6z" />
      <path d="M12 11v3M5 21a9 9 0 0 1 14 0" />
    </>
  ),
  'semiologie-graphique': (
    <>
      <rect x="3" y="4" width="5" height="4" />
      <rect x="3" y="10" width="5" height="4" />
      <rect x="3" y="16" width="5" height="4" />
      <path d="M11 6h10M11 12h8M11 18h6" />
    </>
  ),
  'protomaps-shortbread': (
    <>
      <path d="M12 3l9 4.5-9 4.5-9-4.5z" />
      <path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5" />
    </>
  ),
  gtfs: (
    <>
      <rect x="5" y="3" width="14" height="14" rx="2" />
      <path d="M5 11h14M8 21l2-4M16 21l-2-4" />
      <circle cx="9" cy="14" r="0.5" />
      <circle cx="15" cy="14" r="0.5" />
    </>
  ),
  osmium: (
    <>
      <path d="M3 6h7l2 3h9v10H3z" />
      <path d="M8 14h8M13 11l3 3-3 3" />
    </>
  ),
  'concertation-osm': (
    <>
      <path d="M3 4h12v8H8l-3 3v-3H3z" />
      <path d="M17 8h4v8h-2v3l-3-3h-5v-2" />
    </>
  ),
  'charte-vers-style': (
    <>
      <circle cx="5" cy="6" r="2" />
      <circle cx="5" cy="12" r="2" />
      <circle cx="5" cy="18" r="2" />
      <path d="M9 12h3M10.5 10l1.5 2-1.5 2" />
      <path d="M14 6l3.5-1.5L21 6v13l-3.5-1.5L14 19z" />
      <path d="M17.5 4.5v13" />
    </>
  ),
  'recette-client': (
    <>
      <rect x="4" y="3" width="16" height="18" />
      <path d="M8 9l2 2 4-4M8 16h8" />
    </>
  ),
  'prise-de-parole': (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
    </>
  ),
};
